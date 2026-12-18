import { matchesWorkshopSession } from '../../shared/workshop-order'
import type {
  WorkshopBookingReturn,
  WorkshopOrderStatus,
} from '../../shared/workshop-order'
import { resolveWorkshopOffer } from './workshop-pricing'
import { env } from 'cloudflare:workers'
import { assertSameOrigin, hash, intakeRequest } from './intake'
import {
  workshopBookingPaths,
  workshopCheckoutOrigin,
  workshopCopy,
  workshopPaths,
  type WorkshopLocale,
} from '../../shared/workshop'

function stripeLiveMode() {
  const key = env.STRIPE_SECRET_KEY
  if (key?.startsWith('sk_test_')) return false
  if (key?.startsWith('sk_live_')) return true
  return undefined
}

export function workshopCheckoutEnabled() {
  return Boolean(
    stripeLiveMode() !== undefined &&
    /^price_[\w]+$/.test(env.STRIPE_WORKSHOP_PRICE_ID ?? '') &&
    env.INTAKE_BRIDGE_SECRET,
  )
}

// Stripe localizes Checkout controls, but catalog product text stays in English.
// Keep the configured price as the source for the Latvian inline item.
async function latvianLineItem(
  priceId: string,
  amount: number,
  livemode: boolean,
) {
  const response = await fetch(
    `https://api.stripe.com/v1/prices/${encodeURIComponent(priceId)}?expand[]=product`,
    {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!response.ok) return null
  const price = (await response.json()) as {
    id: string
    active: boolean
    livemode: boolean
    type: string
    currency: string
    unit_amount: number
    tax_behavior?: string
    product: { active: boolean; images?: string[]; tax_code?: string | null }
  }
  if (
    price.id !== priceId ||
    !price.active ||
    !price.product?.active ||
    price.livemode !== livemode ||
    price.type !== 'one_time' ||
    price.currency !== 'eur' ||
    price.unit_amount !== amount
  )
    return null

  const item: Record<string, string> = {
    'metadata[workshopPriceId]': priceId,
    'line_items[0][price_data][currency]': price.currency,
    'line_items[0][price_data][unit_amount]': String(price.unit_amount),
    'line_items[0][price_data][product_data][name]': workshopCopy.lv.title,
    'line_items[0][price_data][product_data][description]':
      'Privāta 60 minūšu konsultācija tiešsaistē maziem un vidējiem uzņēmumiem. Izpētīsim, kā izmantot MI jūsu idejai vai darba procesam. Varat uzaicināt vienu kolēģi. Saņemsiet rakstisku plānu ar konkrētu pirmo soli. Programmēšanas prasmes nav vajadzīgas. Konsultācija pieejama latviešu un angļu valodā.',
  }
  if (price.tax_behavior === 'inclusive' || price.tax_behavior === 'exclusive')
    item['line_items[0][price_data][tax_behavior]'] = price.tax_behavior
  if (price.product.tax_code)
    item['line_items[0][price_data][product_data][tax_code]'] =
      price.product.tax_code
  if (price.product.images?.[0])
    item['line_items[0][price_data][product_data][images][0]'] =
      price.product.images[0]
  return item
}

export async function beginWorkshopCheckout(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    // A no-referrer policy can hide Origin on a native form POST.
    // Only trust browser-confirmed same-origin navigation in that case.
    const origin = request.headers.get('Origin')
    if (
      (origin !== null && origin !== 'null') ||
      request.headers.get('Sec-Fetch-Site') !== 'same-origin' ||
      request.headers.get('Sec-Fetch-Mode') !== 'navigate' ||
      request.headers.get('Sec-Fetch-Dest') !== 'document'
    )
      return new Response('Forbidden', { status: 403 })
  }
  const form = await request.formData().catch(() => null)
  const locale = form?.get('locale')
  if (locale !== 'en' && locale !== 'lv')
    return new Response('Invalid language', { status: 400 })
  const failed = () =>
    Response.redirect(
      new URL(
        `${workshopBookingPaths[locale]}?checkout=unavailable`,
        request.url,
      ),
      303,
    )
  const livemode = stripeLiveMode()
  if (livemode === undefined || !workshopCheckoutEnabled()) return failed()
  const url = new URL(request.url)
  if (
    livemode &&
    (url.protocol !== 'https:' ||
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
  )
    return failed()

  try {
    const origin = url.origin
    const receipt = crypto.randomUUID()
    const { amount, priceId } = resolveWorkshopOffer(request)
    if (!priceId || form?.get('shownPrice') !== String(amount)) return failed()
    const item =
      locale === 'lv'
        ? await latvianLineItem(priceId, amount, livemode)
        : { 'line_items[0][price]': priceId }
    if (!item) return failed()
    const { orderId } = await intakeRequest<{ orderId: string }>({
      operation: 'workshop-order-create',
      livemode,
      receiptHash: await hash(receipt),
      locale,
      priceId,
      amount,
    })
    const payload = new URLSearchParams({
      mode: 'payment',
      locale,
      'payment_method_types[0]': 'card',
      ...item,
      'expand[0]': 'line_items',
      'line_items[0][quantity]': '1',
      'adaptive_pricing[enabled]': 'false',
      'wallet_options[link][display]': 'never',
      'metadata[workshopOrderId]': orderId,
      success_url: `${origin}${workshopBookingPaths[locale]}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${workshopPaths[locale]}`,
    })
    const response = await fetch(
      'https://api.stripe.com/v1/checkout/sessions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
          'Idempotency-Key': `workshop-${orderId}`,
        },
        body: payload,
        signal: AbortSignal.timeout(12_000),
      },
    )
    if (!response.ok) return failed()
    const session = (await response.json()) as {
      id: string
      url: string
      mode: string
      livemode: boolean
      amount_total: number
      amount_subtotal: number
      currency: string
      metadata?: { workshopPriceId?: string }
      line_items?: {
        data: {
          price?: { id: string; unit_amount: number; currency: string }
          quantity: number
        }[]
      }
    }
    const destination = new URL(session.url)
    const chargedPrice = session.line_items?.data[0]?.price
    if (
      destination.origin !== workshopCheckoutOrigin ||
      session.livemode !== livemode ||
      session.mode !== 'payment' ||
      session.currency !== 'eur' ||
      session.amount_subtotal !== amount ||
      session.amount_total !== amount ||
      !matchesWorkshopSession(session.id, livemode) ||
      session.line_items?.data.length !== 1 ||
      (locale === 'lv'
        ? session.metadata?.workshopPriceId !== priceId ||
          chargedPrice?.unit_amount !== amount ||
          chargedPrice.currency !== 'eur'
        : chargedPrice?.id !== priceId) ||
      session.line_items.data[0]?.quantity !== 1
    )
      return failed()

    await intakeRequest({
      operation: 'workshop-order-bind',
      orderId,
      sessionId: session.id,
    })
    return new Response(null, {
      status: 303,
      headers: {
        Location: destination.href,
        'Cache-Control': 'no-store',
        'Set-Cookie': `qd-workshop-${session.id}=${receipt}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${origin.startsWith('https:') ? '; Secure' : ''}`,
      },
    })
  } catch {
    console.error('Workshop Checkout could not be created.')
    return failed()
  }
}

export async function readWorkshopStatus(
  request: Request,
  locale: WorkshopLocale,
): Promise<WorkshopBookingReturn> {
  const sessionId = new URL(request.url).searchParams.get('session_id')
  const livemode = stripeLiveMode()
  const reference =
    livemode !== undefined && matchesWorkshopSession(sessionId, livemode)
      ? sessionId
      : null
  const unavailable: WorkshopBookingReturn = {
    order: { status: 'unavailable' },
    proof: null,
    reference,
  }
  if (!reference) return unavailable
  const prefix = `qd-workshop-${reference}=`
  const receipt = request.headers
    .get('Cookie')
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length)
  if (!receipt || !/^[\da-f-]{36}$/.test(receipt)) return unavailable
  try {
    const proof = {
      receiptHash: await hash(receipt),
      sessionId: reference,
      locale,
    }
    const order = await intakeRequest<WorkshopOrderStatus>({
      operation: 'workshop-order-status',
      ...proof,
    })
    return order.status === 'unavailable'
      ? unavailable
      : { order, proof, reference }
  } catch {
    return unavailable
  }
}

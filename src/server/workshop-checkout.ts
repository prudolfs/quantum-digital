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
      'line_items[0][price]': priceId,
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
      line_items?: { data: { price?: { id: string }; quantity: number }[] }
    }
    const destination = new URL(session.url)
    if (
      destination.origin !== workshopCheckoutOrigin ||
      session.livemode !== livemode ||
      session.mode !== 'payment' ||
      session.currency !== 'eur' ||
      session.amount_subtotal !== amount ||
      session.amount_total !== amount ||
      !matchesWorkshopSession(session.id, livemode) ||
      session.line_items?.data.length !== 1 ||
      session.line_items.data[0]?.price?.id !== priceId ||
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

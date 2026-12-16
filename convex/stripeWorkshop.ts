import { internal } from './_generated/api'
import { httpAction } from './_generated/server'

export async function verifyStripeSignature(
  body: string,
  header: string,
  secret: string,
  now: number,
) {
  const fields = header.split(',').map((field) => field.trim().split('='))
  const timestamp = fields.find(([name]) => name === 't')?.[1]
  if (
    !timestamp ||
    !/^\d+$/.test(timestamp) ||
    Math.abs(now / 1000 - Number(timestamp)) > 300
  )
    return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  )
  const payload = encoder.encode(`${timestamp}.${body}`)
  for (const [name, value] of fields) {
    if (name !== 'v1' || !value || !/^[a-f0-9]{64}$/.test(value)) continue
    const signature = Uint8Array.from(value.match(/../g)!, (byte) =>
      Number.parseInt(byte, 16),
    )
    if (await crypto.subtle.verify('HMAC', key, signature, payload)) return true
  }
  return false
}

export const stripeWorkshopWebhook = httpAction(async (ctx, request) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get('Stripe-Signature')
  if (!secret) return new Response('Webhook unavailable', { status: 503 })
  const body = await request.text()
  if (
    !signature ||
    !(await verifyStripeSignature(body, signature, secret, Date.now()))
  )
    return new Response('Invalid signature', { status: 400 })

  let event
  try {
    event = JSON.parse(body)
  } catch {
    return new Response('Invalid event', { status: 400 })
  }
  const session = event?.data?.object
  if (
    event?.type !== 'checkout.session.completed' ||
    !session?.metadata?.workshopOrderId
  )
    return new Response(null, { status: 204 })
  if (
    event.livemode !== false ||
    session.livemode !== false ||
    session.mode !== 'payment' ||
    session.payment_status !== 'paid' ||
    !Array.isArray(session.payment_method_types) ||
    session.payment_method_types.length !== 1 ||
    session.payment_method_types[0] !== 'card' ||
    typeof session.id !== 'string' ||
    typeof event.id !== 'string' ||
    typeof session.metadata.workshopOrderId !== 'string' ||
    !Number.isSafeInteger(session.amount_total) ||
    typeof session.currency !== 'string'
  )
    return new Response('Invalid workshop payment', { status: 400 })

  const result = await ctx.runMutation(internal.workshopOrders.recordPayment, {
    orderId: session.metadata.workshopOrderId,
    sessionId: session.id,
    amount: session.amount_total,
    currency: session.currency,
    eventId: event.id,
  })
  if (result === 'pending')
    return new Response('Order session is being saved', { status: 503 })
  if (result === 'invalid')
    return new Response('Invalid workshop order', { status: 400 })
  return new Response(null, { status: 204 })
})

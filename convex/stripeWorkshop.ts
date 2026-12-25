import { z } from 'zod'
import { matchesWorkshopSession } from '../shared/workshop-order'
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
  const signature = request.headers.get('Stripe-Signature')
  if (!signature) return new Response('Invalid signature', { status: 400 })
  const body = await request.text()
  let event
  try {
    event = JSON.parse(body)
  } catch {
    return new Response('Invalid event', { status: 400 })
  }
  // Only use the unverified flag to select a key. Never fall back to the other mode.
  const livemode = event?.livemode
  if (typeof livemode !== 'boolean')
    return new Response('Invalid event mode', { status: 400 })
  const testSecret = process.env.STRIPE_WEBHOOK_SECRET_TEST
  const liveSecret = process.env.STRIPE_WEBHOOK_SECRET_LIVE
  const secret = livemode ? liveSecret : testSecret
  if (!secret || testSecret === liveSecret)
    return new Response('Webhook unavailable', { status: 503 })
  if (!(await verifyStripeSignature(body, signature, secret, Date.now())))
    return new Response('Invalid signature', { status: 400 })
  const session = event?.data?.object
  if (session?.livemode !== livemode)
    return new Response('Invalid object mode', { status: 400 })
  if (event?.type === 'charge.refunded') {
    if (
      session.refunded === true &&
      Number.isSafeInteger(session.amount) &&
      session.amount > 0 &&
      session.amount_refunded === session.amount &&
      session.currency === 'eur' &&
      typeof session.payment_intent === 'string' &&
      /^pi_[a-zA-Z0-9_]+$/.test(session.payment_intent)
    )
      await ctx.runMutation(internal.workshopOrders.recordRefund, {
        livemode,
        paymentIntentId: session.payment_intent,
      })
    return new Response(null, { status: 204 })
  }
  if (
    event?.type !== 'checkout.session.completed' ||
    !session?.metadata?.workshopOrderId
  )
    return new Response(null, { status: 204 })
  if (
    session.mode !== 'payment' ||
    session.payment_status !== 'paid' ||
    !Array.isArray(session.payment_method_types) ||
    session.payment_method_types.length !== 1 ||
    session.payment_method_types[0] !== 'card' ||
    !matchesWorkshopSession(session.id, livemode) ||
    typeof session.payment_intent !== 'string' ||
    !/^pi_[a-zA-Z0-9_]+$/.test(session.payment_intent) ||
    typeof event.id !== 'string' ||
    typeof session.metadata.workshopOrderId !== 'string' ||
    !Number.isSafeInteger(session.amount_total) ||
    typeof session.currency !== 'string'
  )
    return new Response('Invalid workshop payment', { status: 400 })

  const result = await ctx.runMutation(internal.workshopOrders.recordPayment, {
    livemode,
    orderId: session.metadata.workshopOrderId,
    sessionId: session.id,
    email: z
      .email()
      .safeParse(session.customer_details?.email ?? session.customer_email)
      .data,
    amount: session.amount_total,
    currency: session.currency,
    eventId: event.id,
    paymentIntentId: session.payment_intent,
  })
  if (result === 'pending')
    return new Response('Order session is being saved', { status: 503 })
  if (result === 'invalid')
    return new Response('Invalid workshop order', { status: 400 })
  return new Response(null, { status: 204 })
})

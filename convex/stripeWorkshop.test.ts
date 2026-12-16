// @vitest-environment edge-runtime
import { convexTest } from 'convex-test'
import { expect, test, vi } from 'vitest'
import { internal } from './_generated/api'
import schema from './schema'
import { verifyStripeSignature } from './stripeWorkshop'

const secret = 'whsec_test'
const modules = import.meta.glob('./**/*.ts')

async function sign(body: string, timestamp: number) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(`${timestamp}.${body}`),
  )
  const digest = Array.from(new Uint8Array(mac), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
  return `t=${timestamp},v1=${digest}`
}

test('Stripe signatures bind the original body and a recent timestamp', async () => {
  const body = '{"id":"evt_test"}'
  const timestamp = 1_767_000_000
  const header = await sign(body, timestamp)
  expect(
    await verifyStripeSignature(body, header, secret, timestamp * 1000),
  ).toBe(true)
  expect(
    await verifyStripeSignature(`${body}\n`, header, secret, timestamp * 1000),
  ).toBe(false)
  expect(
    await verifyStripeSignature(body, header, secret, (timestamp + 301) * 1000),
  ).toBe(false)
})

test('verified checkout records the expected payment once and exposes it only to the buyer', async () => {
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', secret)
  try {
    const t = convexTest(schema, modules)
    const { orderId } = await t.mutation(internal.workshopOrders.create, {
      receiptHash: 'buyer',
      locale: 'lv',
      priceId: 'price_sandbox',
      amount: 14900,
    })
    const sessionId = 'cs_test_workshop'
    await t.mutation(internal.workshopOrders.bind, { orderId, sessionId })
    async function send(amount: number, eventId: string) {
      const body = JSON.stringify({
        id: eventId,
        type: 'checkout.session.completed',
        livemode: false,
        data: {
          object: {
            id: sessionId,
            livemode: false,
            mode: 'payment',
            payment_status: 'paid',
            payment_method_types: ['card'],
            metadata: { workshopOrderId: orderId },
            amount_total: amount,
            currency: 'eur',
          },
        },
      })
      return t.fetch('/stripe/workshop', {
        method: 'POST',
        body,
        headers: {
          'Stripe-Signature': await sign(body, Math.floor(Date.now() / 1000)),
        },
      })
    }
    const args = { receiptHash: 'buyer', sessionId, locale: 'lv' as const }
    expect((await send(11900, 'evt_wrong')).status).toBe(400)
    expect(await t.query(internal.workshopOrders.status, args)).toEqual({
      status: 'pending',
    })
    expect((await send(14900, 'evt_paid')).status).toBe(204)
    expect((await send(14900, 'evt_retry')).status).toBe(204)
    expect((await t.run((ctx) => ctx.db.get(orderId)))?.eventId).toBe(
      'evt_paid',
    )
    expect(await t.query(internal.workshopOrders.status, args)).toEqual({
      status: 'paid',
    })
    expect(
      await t.query(internal.workshopOrders.status, {
        ...args,
        receiptHash: 'other',
      }),
    ).toEqual({ status: 'unavailable' })
  } finally {
    vi.unstubAllEnvs()
  }
})

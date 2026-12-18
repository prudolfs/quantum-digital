// @vitest-environment edge-runtime
import { convexTest } from 'convex-test'
import { expect, test, vi } from 'vitest'
import { api, internal } from './_generated/api'
import schema from './schema'
import { verifyStripeSignature } from './stripeWorkshop'

const secret = 'whsec_test'
const modules = import.meta.glob('./**/*.ts')

async function sign(body: string, timestamp: number, signingSecret = secret) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(signingSecret),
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
  vi.stubEnv('STRIPE_WEBHOOK_SECRET_TEST', secret)
  vi.useFakeTimers()
  try {
    const t = convexTest(schema, modules)
    const { orderId } = await t.mutation(internal.workshopOrders.create, {
      livemode: false,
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
            payment_intent: 'pi_workshop',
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
      status: 'preparing',
    })
    expect(
      await t.query(internal.workshopOrders.status, {
        ...args,
        receiptHash: 'other',
      }),
    ).toEqual({ status: 'unavailable' })
  } finally {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  }
})

test('private link handoff is claim-once, buyer scoped, and revoked on full refund', async () => {
  vi.useFakeTimers()
  vi.stubEnv('CAL_WORKSHOP_EVENT_TYPE_ID', '123')
  vi.stubEnv('CAL_WORKSHOP_API_KEY', 'cal_test')
  const url = 'https://cal.com/d/workshop-test'
  const fetchCal = vi.fn(
    async (_input: RequestInfo | URL, init?: RequestInit) =>
      init?.method === 'POST'
        ? Response.json({ data: { linkId: 'private-test', bookingUrl: url } })
        : Response.json({ status: 'success' }),
  )
  vi.stubGlobal('fetch', fetchCal)
  try {
    const t = convexTest(schema, modules)
    const { orderId } = await t.mutation(internal.workshopOrders.create, {
      livemode: false,
      receiptHash: 'buyer',
      locale: 'en',
      priceId: 'price_sandbox',
      amount: 14900,
    })
    const sessionId = 'cs_test_workshop'
    await t.mutation(internal.workshopOrders.bind, { orderId, sessionId })
    const args = { receiptHash: 'buyer', sessionId, locale: 'en' as const }
    expect(await t.query(api.workshopOrders.watch, args)).toEqual({
      status: 'pending',
    })
    const payment = {
      livemode: false,
      orderId,
      sessionId,
      amount: 14900,
      currency: 'eur',
      eventId: 'evt_paid',
      paymentIntentId: 'pi_paid',
    }
    await t.mutation(internal.workshopOrders.recordPayment, payment)
    await t.action(internal.workshopCal.createLink, { orderId })
    await t.finishAllScheduledFunctions(vi.runAllTimers)
    expect(await t.query(api.workshopOrders.watch, args)).toEqual({
      status: 'ready',
      bookingUrl: url,
    })
    expect(
      await t.query(api.workshopOrders.watch, { ...args, locale: 'lv' }),
    ).toEqual({ status: 'unavailable' })
    expect(
      await t.query(api.workshopOrders.watch, {
        ...args,
        receiptHash: 'someone-else',
      }),
    ).toEqual({ status: 'unavailable' })
    expect(fetchCal).toHaveBeenCalledTimes(1)
    expect(fetchCal.mock.calls[0]?.[1]?.body).toBe('{"maxUsageCount":1}')

    await t.mutation(internal.workshopOrders.recordRefund, {
      livemode: false,
      paymentIntentId: 'pi_paid',
    })
    expect(await t.query(api.workshopOrders.watch, args)).toEqual({
      status: 'refunded',
    })
    await t.mutation(internal.workshopOrders.recordRefund, {
      livemode: false,
      paymentIntentId: 'pi_paid',
    })
    await t.finishAllScheduledFunctions(vi.runAllTimers)
    expect(fetchCal).toHaveBeenCalledTimes(2)
    expect(fetchCal.mock.calls[1]?.[0]).toBe(
      'https://api.cal.com/v2/event-types/123/private-links/private-test',
    )
    expect(fetchCal.mock.calls[1]?.[1]?.method).toBe('DELETE')
    expect((await t.run((ctx) => ctx.db.get(orderId)))?.bookingState).toBe(
      'revoked',
    )
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.useRealTimers()
  }
})

test('an ambiguous response requires reconciliation and an early refund stops issuance', async () => {
  vi.useFakeTimers()
  vi.stubEnv('CAL_WORKSHOP_EVENT_TYPE_ID', '123')
  vi.stubEnv('CAL_WORKSHOP_API_KEY', 'cal_test')
  const fetchCal = vi.fn(async () => {
    throw new Error('Connection lost')
  })
  vi.stubGlobal('fetch', fetchCal)
  try {
    const t = convexTest(schema, modules)
    for (const refundFirst of [true, false]) {
      const sessionId = `cs_test_${refundFirst}`
      const paymentIntentId = `pi_${refundFirst}`
      const { orderId } = await t.mutation(internal.workshopOrders.create, {
        livemode: false,
        receiptHash: 'buyer',
        locale: 'lv',
        priceId: 'price_sandbox',
        amount: 11920,
      })
      await t.mutation(internal.workshopOrders.bind, { orderId, sessionId })
      if (refundFirst)
        await t.mutation(internal.workshopOrders.recordRefund, {
          livemode: false,
          paymentIntentId,
        })
      const payment = {
        livemode: false,
        orderId,
        sessionId,
        amount: 11920,
        currency: 'eur',
        eventId: 'evt_paid',
        paymentIntentId,
      }
      await t.mutation(internal.workshopOrders.recordPayment, payment)
      await t.finishAllScheduledFunctions(vi.runAllTimers)
      await t.mutation(internal.workshopOrders.recordPayment, payment)
      await t.finishAllScheduledFunctions(vi.runAllTimers)
      expect(
        await t.query(api.workshopOrders.watch, {
          receiptHash: 'buyer',
          locale: 'lv',
          sessionId,
        }),
      ).toEqual({
        status: refundFirst ? 'refunded' : 'review',
      })
      expect(fetchCal).toHaveBeenCalledTimes(refundFirst ? 0 : 1)
    }
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.useRealTimers()
  }
})

test('shared webhook isolates signed live and sandbox payments and refunds, even for the same intent ID', async () => {
  const liveSecret = 'whsec_live'
  vi.stubEnv('STRIPE_WEBHOOK_SECRET_TEST', secret)
  vi.stubEnv('STRIPE_WEBHOOK_SECRET_LIVE', liveSecret)
  vi.useFakeTimers()
  try {
    const t = convexTest(schema, modules)
    const create = async (livemode: boolean) => {
      const { orderId } = await t.mutation(internal.workshopOrders.create, {
        receiptHash: 'buyer',
        locale: 'en',
        priceId: 'price_example',
        amount: 14900,
        livemode,
      })
      const id = livemode ? 'cs_live_example' : 'cs_test_example'
      await t.mutation(internal.workshopOrders.bind, { orderId, sessionId: id })
      return {
        id,
        livemode,
        mode: 'payment',
        metadata: { workshopOrderId: orderId },
        amount_total: 14900,
        currency: 'eur',
        payment_status: 'paid',
        payment_intent: 'pi_shared',
        payment_method_types: ['card'],
      }
    }
    const send = async (
      type: string,
      object: { livemode: boolean } & Record<string, unknown>,
      key: string,
      livemode = object.livemode,
    ) => {
      const body = JSON.stringify({
        type,
        id: 'evt_example',
        livemode,
        data: { object },
      })
      const signature = await sign(body, Math.floor(Date.now() / 1000), key)
      return (
        await t.fetch('/stripe/workshop', {
          method: 'POST',
          body,
          headers: { 'Stripe-Signature': signature },
        })
      ).status
    }
    const live = await create(true)
    const sandbox = await create(false)
    const paid = 'checkout.session.completed'
    const refunded = 'charge.refunded'
    const refund = {
      livemode: false,
      refunded: true,
      amount: 14900,
      amount_refunded: 14900,
      currency: 'eur',
      payment_intent: 'pi_shared',
    }
    expect(await send(paid, live, secret)).toBe(400)
    expect(await send(paid, sandbox, liveSecret)).toBe(400)
    expect(await send(paid, live, secret, false)).toBe(400)
    expect(await send(paid, { ...live, livemode: false }, secret)).toBe(400)
    expect(
      await send(paid, { ...sandbox, metadata: live.metadata }, secret),
    ).toBe(400)
    expect(await send(refunded, refund, secret)).toBe(204)
    expect(await send(paid, live, liveSecret)).toBe(204)
    expect(await send(paid, sandbox, secret)).toBe(204)
    const status = (sessionId: string) =>
      t.query(api.workshopOrders.watch, {
        sessionId,
        receiptHash: 'buyer',
        locale: 'en',
      })
    expect(await status(sandbox.id)).toEqual({ status: 'refunded' })
    expect(await status(live.id)).toEqual({ status: 'preparing' })
    expect(await send(refunded, refund, secret)).toBe(204)
    expect(await status(live.id)).toEqual({ status: 'preparing' })
    expect(
      await send(refunded, { ...refund, livemode: true }, liveSecret),
    ).toBe(204)
    expect(await status(live.id)).toEqual({ status: 'refunded' })
  } finally {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  }
})

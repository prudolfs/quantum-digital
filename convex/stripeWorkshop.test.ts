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
      emailState: 'failed',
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

test.each([true, false])(
  'paid Latvian checkout retries the same booking email (livemode=%s)',
  async (live) => {
    vi.useFakeTimers()
    vi.stubEnv(
      live ? 'STRIPE_WEBHOOK_SECRET_LIVE' : 'STRIPE_WEBHOOK_SECRET_TEST',
      secret,
    )
    vi.stubEnv('CAL_WORKSHOP_EVENT_TYPE_ID', '123')
    vi.stubEnv('CAL_WORKSHOP_API_KEY', 'mock')
    vi.stubEnv('RESEND_API_KEY', 'mock')
    vi.stubEnv('WORKSHOP_EMAIL_FROM', 'studio@example.com')
    vi.stubEnv('SITE_URL', 'https://example.com')
    const url = 'https://cal.com/d/workshop-private'
    const sends: RequestInit[] = []
    const request = vi.fn(async (input: string, init: RequestInit) => {
      if (input === 'https://api.resend.com/emails') {
        sends.push(init)
        return sends.length === 1
          ? new Response(null, { status: 503 })
          : Response.json({ id: 'msg' })
      }
      return Response.json({ data: { bookingUrl: url, linkId: 'private' } })
    })
    vi.stubGlobal('fetch', request)
    try {
      const t = convexTest(schema, modules)
      const proof = {
        receiptHash: 'buyer',
        locale: 'lv' as const,
        sessionId: live ? 'cs_live_example' : 'cs_test_example',
      }
      const { orderId } = await t.mutation(internal.workshopOrders.create, {
        receiptHash: proof.receiptHash,
        locale: proof.locale,
        priceId: 'price_region',
        amount: 11920,
        livemode: live,
      })
      await t.mutation(internal.workshopOrders.bind, {
        orderId,
        sessionId: proof.sessionId,
      })
      const body = JSON.stringify({
        id: 'evt_live',
        livemode: live,
        type: 'checkout.session.completed',
        data: {
          object: {
            id: proof.sessionId,
            livemode: live,
            mode: 'payment',
            metadata: { workshopOrderId: orderId },
            amount_total: 11920,
            currency: 'eur',
            payment_status: 'paid',
            payment_intent: 'pi_live',
            payment_method_types: ['card'],
            customer_details: { email: 'buyer@example.com' },
          },
        },
      })
      const signature = await sign(body, Math.floor(Date.now() / 1000))
      for (let i = 0; i < 2; i++) {
        const response = await t.fetch('/stripe/workshop', {
          method: 'POST',
          body,
          headers: { 'Stripe-Signature': signature },
        })
        expect(response.status).toBe(204)
      }
      await t.finishAllScheduledFunctions(vi.runAllTimers)
      expect(sends).toHaveLength(2)
      expect(new Headers(sends[0].headers).get('Idempotency-Key')).toBe(
        'workshop-booking/' + orderId,
      )
      expect(sends[1].headers).toEqual(sends[0].headers)
      expect(sends[1].body).toBe(sends[0].body)
      const email = JSON.parse(String(sends[0].body))
      expect(email.to).toEqual(['buyer@example.com'])
      expect(email.subject).toContain('MI konsultācija')
      expect(email.subject.startsWith('[TEST]')).toBe(!live)
      for (const part of [email.html, email.text]) {
        expect(part).toContain(url)
        expect(part).toContain('Reģionālā atlaide −20%')
        expect(part).toContain('119,20')
        expect(part).toContain('−29,80')
      }
      expect(await t.query(api.workshopOrders.watch, proof)).toEqual({
        status: 'ready',
        bookingUrl: url,
        emailState: 'sent',
      })
      expect(
        (await t.run((ctx) => ctx.db.get(orderId)))?.bookingEmail,
      ).toBeUndefined()
      await t.action(internal.workshopEmail.send, { orderId, attempt: 0 })
      expect(sends).toHaveLength(2)
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  },
)

test('a refund clears the recipient and suppresses a queued email', async () => {
  vi.useFakeTimers()
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  try {
    const t = convexTest(schema, modules)
    const orderId = await t.run((ctx) =>
      ctx.db.insert('workshopOrders', {
        locale: 'en',
        receiptHash: 'buyer',
        amount: 14900,
        priceId: 'price_full',
        livemode: true,
        status: 'paid',
        paymentIntentId: 'pi_refund',
        bookingState: 'ready',
        bookingUrl: 'https://cal.com/d/test',
        bookingEmail: 'buyer@example.com',
        emailState: 'queued',
      }),
    )
    await t.mutation(internal.workshopOrders.recordRefund, {
      paymentIntentId: 'pi_refund',
      livemode: true,
    })
    await t.action(internal.workshopEmail.send, { orderId, attempt: 1 })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(
      (await t.run((ctx) => ctx.db.get(orderId)))?.bookingEmail,
    ).toBeUndefined()
  } finally {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})

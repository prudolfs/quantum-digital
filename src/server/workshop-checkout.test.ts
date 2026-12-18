import { expect, test, vi } from 'vitest'
import { env } from 'cloudflare:workers'
import { intakeRequest } from './intake'
import { beginWorkshopCheckout, readWorkshopStatus } from './workshop-checkout'

vi.mock('cloudflare:workers', () => ({ env: {} }))

vi.mock('./intake', async (original) => ({
  ...(await original<typeof import('./intake')>()),
  intakeRequest: vi.fn(),
}))

const navigation = {
  'Sec-Fetch-Site': 'same-origin',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Dest': 'document',
}

function submit(headers: Record<string, string>) {
  return beginWorkshopCheckout(
    new Request('https://example.com/api/workshop-checkout', {
      method: 'POST',
      headers,
      body: new URLSearchParams({ locale: 'en' }),
    }),
  )
}

test('checkout accepts a matching origin or a same-origin form with a hidden origin', async () => {
  for (const headers of [
    { Origin: 'https://example.com' },
    navigation,
    { ...navigation, Origin: 'null' },
  ]) {
    const response = await submit(headers)
    // Stripe is disabled in this test, so accepted requests reach the local fallback.
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toContain('checkout=unavailable')
  }
})

test('checkout rejects conflicting origins and unverified form submissions', async () => {
  const cases: Record<string, string>[] = [
    {},
    { Origin: 'null' },
    { ...navigation, Origin: 'https://other.example.com' },
    { ...navigation, 'Sec-Fetch-Site': 'cross-site', Origin: 'null' },
    { ...navigation, 'Sec-Fetch-Site': 'same-site' },
    { ...navigation, 'Sec-Fetch-Mode': 'cors' },
    { ...navigation, 'Sec-Fetch-Dest': 'iframe' },
  ]
  for (const headers of cases) expect((await submit(headers)).status).toBe(403)
})

const start = (base: string) =>
  beginWorkshopCheckout(
    new Request(base + '/api/workshop-checkout', {
      method: 'POST',
      headers: { Origin: base },
      body: new URLSearchParams({ locale: 'en', shownPrice: '14900' }),
    }),
  )

test.each([true, false])(
  'checkout and receipt enforce the key mode (live=%s)',
  async (livemode) => {
    const mode = livemode ? 'live' : 'test'
    const other = livemode ? 'test' : 'live'
    const origin = livemode ? 'https://example.com' : 'http://localhost:3000'
    const sessionId = `cs_${mode}_example`
    const key = `sk_${mode}_example`
    const priceId = `price_${mode}`
    Object.assign(env, {
      STRIPE_SECRET_KEY: key,
      STRIPE_WORKSHOP_PRICE_ID: priceId,
      INTAKE_BRIDGE_SECRET: 'test',
    })
    const session = {
      id: sessionId,
      livemode,
      url: 'https://checkout.stripe.com/c/pay/' + sessionId,
      mode: 'payment',
      currency: 'eur',
      amount_total: 14900,
      amount_subtotal: 14900,
      line_items: { data: [{ price: { id: priceId }, quantity: 1 }] },
    }
    const stripe = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ ...session, livemode: !livemode }))
      .mockResolvedValueOnce(
        Response.json({ ...session, id: `cs_${other}_example` }),
      )
      .mockResolvedValueOnce(Response.json(session))
    vi.stubGlobal('fetch', stripe)
    const bridge = vi.mocked(intakeRequest)
    bridge.mockResolvedValue({ orderId: 'order' })
    try {
      if (livemode) {
        expect(
          (await start('http://localhost:3000')).headers.get('location'),
        ).toContain('checkout=unavailable')
        expect(stripe).not.toHaveBeenCalled()
      }
      for (let i = 0; i < 2; i++)
        expect((await start(origin)).headers.get('location')).toContain(
          'checkout=unavailable',
        )
      expect(bridge).not.toHaveBeenCalledWith(
        expect.objectContaining({ operation: 'workshop-order-bind' }),
      )
      const result = await start(origin)
      expect(result.headers.get('location')).toBe(session.url)
      expect(bridge).toHaveBeenCalledWith(
        expect.objectContaining({
          operation: 'workshop-order-create',
          livemode,
          priceId,
        }),
      )
      expect(bridge).toHaveBeenCalledWith({
        operation: 'workshop-order-bind',
        orderId: 'order',
        sessionId,
      })
      expect(stripe.mock.calls[2][1].headers.Authorization).toBe(
        'Bearer ' + key,
      )
      const cookie = result.headers.get('set-cookie')!.split(';')[0]
      const read = () =>
        readWorkshopStatus(
          new Request(origin + '/?session_id=' + sessionId, {
            headers: { Cookie: cookie },
          }),
          'en',
        )
      bridge.mockResolvedValue({ status: 'preparing' })
      expect((await read()).order.status).toBe('preparing')
      env.STRIPE_SECRET_KEY = `sk_${other}_example`
      expect((await read()).order.status).toBe('unavailable')
    } finally {
      delete env.STRIPE_SECRET_KEY
      delete env.STRIPE_WORKSHOP_PRICE_ID
      delete env.INTAKE_BRIDGE_SECRET
      bridge.mockReset()
      vi.unstubAllGlobals()
    }
  },
)

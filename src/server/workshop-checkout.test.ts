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

test.each([
  ['en', 'LV', 11920, 'price_regional'],
  ['lv', 'LV', 11920, 'price_regional'],
  ['en', 'GB', 14900, 'price_standard'],
  ['lv', 'GB', 14900, 'price_standard'],
] as const)(
  'checkout in %s from %s uses the country price and selected language',
  async (locale, country, amount, priceId) => {
    Object.assign(env, {
      STRIPE_SECRET_KEY: 'sk_test_example',
      STRIPE_WORKSHOP_PRICE_ID: 'price_standard',
      STRIPE_WORKSHOP_REGIONAL_PRICE_ID: 'price_regional',
      INTAKE_BRIDGE_SECRET: 'test',
    })
    const bridge = vi.mocked(intakeRequest)
    bridge.mockResolvedValue({ orderId: 'order' })
    const stripe = vi.fn()
    const catalog = {
      id: priceId,
      active: true,
      livemode: false,
      type: 'one_time',
      currency: 'eur',
      unit_amount: amount,
      product: {
        active: true,
        tax_code: 'txcd_example',
        images: ['https://example.com/image.png'],
      },
    }
    if (locale === 'lv') stripe.mockResolvedValueOnce(Response.json(catalog))
    const destination = 'https://checkout.stripe.com/c/pay/cs_test_example'
    stripe.mockResolvedValueOnce(
      Response.json({
        id: 'cs_test_example',
        url: destination,
        livemode: false,
        mode: 'payment',
        currency: 'eur',
        amount_total: amount,
        amount_subtotal: amount,
        metadata: { workshopPriceId: priceId },
        line_items: {
          data: [
            {
              price: {
                id: locale === 'lv' ? 'price_inline' : priceId,
                unit_amount: amount,
                currency: 'eur',
              },
              quantity: 1,
            },
          ],
        },
      }),
    )
    vi.stubGlobal('fetch', stripe)
    const origin = 'https://example.com'
    const startCheckout = () =>
      beginWorkshopCheckout(
        Object.assign(
          new Request(origin + '/api/workshop-checkout', {
            method: 'POST',
            headers: { Origin: origin },
            body: new URLSearchParams({ locale, shownPrice: String(amount) }),
          }),
          { cf: { country } },
        ),
      )
    try {
      const result = await startCheckout()
      expect(result.headers.get('location')).toBe(destination)
      const data = stripe.mock.calls.at(-1)?.[1].body as URLSearchParams
      const path =
        locale === 'lv'
          ? '/lv/pakalpojumi/mi-darbnica'
          : '/services/ai-guidance'
      const booking = locale === 'lv' ? '/rezervacija' : '/booking'
      expect(data.get('locale')).toBe(locale)
      expect(data.get('cancel_url')).toBe(origin + path)
      expect(data.get('success_url')).toBe(
        origin + path + booking + '?session_id={CHECKOUT_SESSION_ID}',
      )
      expect(bridge).toHaveBeenCalledWith(
        expect.objectContaining({
          operation: 'workshop-order-create',
          locale,
          priceId,
          amount,
        }),
      )
      if (locale === 'lv') {
        expect(stripe.mock.calls[0][0]).toContain('/prices/' + priceId + '?')
        expect(data.get('line_items[0][price_data][product_data][name]')).toBe(
          'MI konsultācija',
        )
        expect(
          data.get('line_items[0][price_data][product_data][tax_code]'),
        ).toBe(catalog.product.tax_code)
        expect(
          data.get('line_items[0][price_data][product_data][images][0]'),
        ).toBe(catalog.product.images[0])
        expect(data.get('line_items[0][price_data][unit_amount]')).toBe(
          String(amount),
        )
        expect(data.get('metadata[workshopPriceId]')).toBe(priceId)
        stripe.mockResolvedValueOnce(
          Response.json({ ...catalog, unit_amount: amount + 1 }),
        )
        expect((await startCheckout()).headers.get('location')).toBe(
          origin + path + booking + '?checkout=unavailable',
        )
        expect(stripe).toHaveBeenCalledTimes(3)
      } else {
        expect(data.get('line_items[0][price]')).toBe(priceId)
        expect(stripe).toHaveBeenCalledTimes(1)
      }
    } finally {
      delete env.STRIPE_SECRET_KEY
      delete env.STRIPE_WORKSHOP_PRICE_ID
      delete env.STRIPE_WORKSHOP_REGIONAL_PRICE_ID
      delete env.INTAKE_BRIDGE_SECRET
      bridge.mockReset()
      vi.unstubAllGlobals()
    }
  },
)

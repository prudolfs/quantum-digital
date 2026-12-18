import { expect, test, vi } from 'vitest'

vi.mock('cloudflare:workers', () => ({ env: {} }))

import { resolveWorkshopOffer, workshopPriceForChat } from './workshop-pricing'

const config = {
  STRIPE_WORKSHOP_PRICE_ID: 'price_standard',
  STRIPE_WORKSHOP_REGIONAL_PRICE_ID: 'price_regional',
}

test('selects the Stripe price using Cloudflare country independently of URL language', () => {
  for (const path of ['/services/ai-guidance', '/lv/pakalpojumi/mi-darbnica']) {
    for (const country of ['IN', 'LV']) {
      const request = Object.assign(new Request(`https://example.com${path}`), {
        cf: { country },
      })
      expect(resolveWorkshopOffer(request, config)).toEqual({
        amount: 11920,
        priceId: 'price_regional',
      })
      expect(
        resolveWorkshopOffer(request, {
          ...config,
          STRIPE_WORKSHOP_REGIONAL_PRICE_ID: undefined,
        }),
      ).toEqual({ amount: 14900, priceId: 'price_standard' })
    }
  }
})

test('falls back to the base price for unknown or ineligible countries and ignores client headers', () => {
  const request = new Request('https://example.com', {
    headers: { 'CF-IPCountry': 'IN' },
  })
  expect(resolveWorkshopOffer(request, config)).toEqual({
    amount: 14900,
    priceId: 'price_standard',
  })
  for (const country of ['BR', 'GB', 'XX', 'T1']) {
    expect(
      resolveWorkshopOffer(Object.assign(request, { cf: { country } }), config),
    ).toEqual({ amount: 14900, priceId: 'price_standard' })
  }
})

test('chat quotes the applicable price without exposing country or Stripe details', () => {
  const english = Object.assign(
    new Request('https://example.com/api/chat?workshop=en'),
    { cf: { country: 'LV' } },
  )
  const latvian = Object.assign(
    new Request('https://example.com/api/chat?workshop=lv'),
    { cf: { country: 'GB' } },
  )
  const discounted = workshopPriceForChat(english, 'en', config)
  expect(discounted).toContain('quote €119.20 per business')
  expect(discounted).toContain('20% regional discount')
  expect(discounted).toContain('standard price of €149 only for comparison')
  expect(discounted).not.toContain('price_regional')
  expect(discounted).not.toContain('LV')

  const fullPrice = workshopPriceForChat(latvian, 'lv', config)
  expect(fullPrice).toMatch(/quote 149\s€ per business/)
  expect(fullPrice).not.toContain('regional discount')
})

import { expect, test, vi } from 'vitest'
import { beginWorkshopCheckout } from './workshop-checkout'

vi.mock('cloudflare:workers', () => ({ env: {} }))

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

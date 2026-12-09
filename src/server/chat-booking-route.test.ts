import { afterEach, expect, it, vi } from 'vitest'
import { intakeRequest } from '@/server/intake'
import { handleChatBooking } from '@/routes/api.chat-booking'

vi.mock('cloudflare:workers', () => ({
  env: { CAL_API_KEY: 'test-key', CAL_EVENT_TYPE_ID: '123' },
}))
vi.mock('@/server/intake', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/server/intake')>()),
  intakeRequest: vi.fn(),
}))
vi.mock('@/server/turnstile', () => ({
  verifyTurnstile: vi.fn().mockResolvedValue(true),
}))

const offerId = 'meeting-offer'
const start = '2026-12-10T12:00:00.000Z'
const timeZone = 'Europe/Riga'

function confirm() {
  const origin = 'https://example.com'
  return handleChatBooking(
    new Request(`${origin}/api/chat-booking`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: `qd-intake=${'a'.repeat(64)}` },
      body: JSON.stringify({
        offerId,
        eventTypeId: 123,
        start,
        name: 'Test Attendee',
        email: 'attendee@example.com',
        turnstileToken: 'test-token',
      }),
    }),
  )
}

afterEach(() => {
  vi.mocked(intakeRequest).mockReset()
  vi.unstubAllGlobals()
})

it('retains the claimed receipt after a Cal.com timeout and never resends the booking on retry', async () => {
  const receipt = { status: 'unknown', start, timeZone }
  vi.mocked(intakeRequest)
    .mockResolvedValueOnce({ status: 'claimed', timeZone })
    .mockResolvedValueOnce({ status: 'existing', receipt })
  const fetchCal = vi.fn().mockRejectedValue(new Error('Cal.com timed out'))
  vi.stubGlobal('fetch', fetchCal)
  for (const response of [await confirm(), await confirm()]) {
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(receipt)
  }
  expect(fetchCal).toHaveBeenCalledTimes(1)
  expect(intakeRequest).toHaveBeenCalledTimes(2)
  expect(intakeRequest).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ operation: 'booking-claim', offerId, start }),
  )
})

it('returns a conflict and releases the claim when Cal.com rejects a stale slot', async () => {
  vi.mocked(intakeRequest)
    .mockResolvedValueOnce({ status: 'claimed', timeZone })
    .mockResolvedValueOnce(null)
  const fetchCal = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 409 }))
  vi.stubGlobal('fetch', fetchCal)
  const response = await confirm()
  expect(response.status).toBe(409)
  expect(await response.json()).toMatchObject({
    error: expect.stringContaining('refresh availability'),
  })
  expect(fetchCal).toHaveBeenCalledTimes(1)
  expect(intakeRequest).toHaveBeenLastCalledWith({
    operation: 'booking-finish',
    sessionHash: expect.any(String),
    offerId,
    status: 'rejected',
  })
})

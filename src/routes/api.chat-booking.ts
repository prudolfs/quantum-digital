import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { startSchema, type BookingReceipt } from '../../shared/booking'
import { calBookingConfig, createCalBooking } from '@/server/cal-booking'
import {
  assertSameOrigin,
  getSession,
  hash,
  intakeRequest,
  readJson,
} from '@/server/intake'
import { verifyTurnstile } from '@/server/turnstile'

const confirmation = z
  .object({
    offerId: z.string().regex(/^[a-z0-9_-]{1,160}$/i),
    eventTypeId: z.number().int().positive().optional(),
    start: startSchema,
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().max(254).pipe(z.email()),
    turnstileToken: z.string().max(2048),
  })
  .strict()

type Claim =
  | { status: 'claimed'; timeZone: string }
  | { status: 'existing'; receipt: BookingReceipt }
  | { status: 'expired' | 'busy' }

function respond(body: { error: string } | BookingReceipt, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function handleChatBooking(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    return new Response('Forbidden', { status: 403 })
  }
  const session = getSession(request)
  if (!session)
    return respond(
      {
        error:
          'Your chat session expired. Restart the chat and check availability again.',
      },
      401,
    )
  const config = calBookingConfig()
  if (!config)
    return respond({ error: 'Meeting booking is currently unavailable.' }, 503)
  const parsed = confirmation.safeParse(
    await readJson(request, 8000).catch(() => null),
  )
  if (!parsed.success)
    return respond(
      { error: 'Check the time, name and email, then try again.' },
      400,
    )
  const { offerId, eventTypeId, start, name, email, turnstileToken } =
    parsed.data
  const event = config.events.find((entry) =>
    eventTypeId === undefined
      ? entry.durationMinutes === 30
      : entry.eventTypeId === eventTypeId,
  )
  if (!event)
    return respond(
      {
        error: 'This offer expired. Ask the chat to check availability again.',
      },
      409,
    )
  if (!(await verifyTurnstile(request, turnstileToken)))
    return respond({ error: 'Complete the security check and try again.' }, 403)

  const sessionHash = await hash(session)
  let claim: Claim
  try {
    claim = await intakeRequest<Claim>({
      operation: 'booking-claim',
      sessionHash,
      offerId,
      start,
      eventTypeId: event.eventTypeId,
    })
  } catch {
    return respond(
      { error: 'Booking is temporarily unavailable. Please try again.' },
      503,
    )
  }
  if (claim.status === 'existing') return respond(claim.receipt)
  if (claim.status === 'busy')
    return respond(
      { error: 'Wait for the chat response to finish and try again.' },
      409,
    )
  if (claim.status !== 'claimed')
    return respond(
      {
        error: 'This offer expired. Ask the chat to check availability again.',
      },
      409,
    )

  const { timeZone } = claim
  const status = await createCalBooking(
    { apiKey: config.apiKey, ...event },
    start,
    {
      name,
      email,
      timeZone,
    },
  )
  if (status !== 'unknown') {
    try {
      await intakeRequest({
        operation: 'booking-finish',
        sessionHash,
        offerId,
        status,
      })
    } catch {
      console.error('Chat booking receipt could not be saved.')
    }
  }
  if (status === 'rejected')
    return respond(
      {
        error:
          'Cal.com couldn’t book this time. Check your details or ask the chat to refresh availability.',
      },
      409,
    )
  return respond({ status, start, timeZone })
}

export const Route = createFileRoute('/api/chat-booking')({
  server: { handlers: { POST: ({ request }) => handleChatBooking(request) } },
})

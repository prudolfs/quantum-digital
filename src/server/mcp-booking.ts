import type {
  McpBookingClaim,
  McpBookingFinish,
  McpBookingReceipt,
} from '../../shared/mcp-booking'
import { calBookingConfig, createCalBookingResult } from './cal-booking'
import { intakeRequest } from './intake'

function bookingResult(
  status: string,
  message: string,
  details: Record<string, unknown> = {},
) {
  return {
    content: [{ type: 'text' as const, text: message }],
    structuredContent: { status, message, ...details },
  }
}

function describeReceipt({
  reference,
  status,
  start,
  timeZone,
}: McpBookingReceipt) {
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    dateStyle: 'full',
    timeStyle: 'short',
    hourCycle: 'h23',
  }).format(new Date(start))
  const details = { reference, start, timeZone, localTime, durationMinutes: 30 }
  if (status === 'accepted')
    return bookingResult(
      'booked',
      `Booked for ${localTime} (${timeZone}). Check the verified attendee’s email for the calendar invite and RSVP there.`,
      details,
    )
  if (status === 'pending')
    return bookingResult(
      'pending',
      `The ${localTime} (${timeZone}) request is awaiting host approval. Check the verified attendee’s email for updates.`,
      details,
    )
  return bookingResult(
    'unknown',
    `The ${localTime} (${timeZone}) booking is still being checked. Check the attendee’s email and ask Quantum Digital to reconcile reference ${reference} if the outcome stays unclear.`,
    details,
  )
}

const staleSlot = () =>
  bookingResult(
    'stale_slot',
    'This slot is no longer available. Use find_call_times for a fresh slot ID.',
  )
const bookingUnavailable = () =>
  bookingResult('unavailable', 'Call booking is temporarily unavailable.')

export async function bookCall(tokenHash: string, slotId: string) {
  const config = calBookingConfig()
  const event = config?.events.find((entry) => entry.durationMinutes === 30)

  const claim = await intakeRequest<McpBookingClaim>({
    operation: 'mcp-claim-booking',
    tokenHash,
    slotId,
    ...(event ? { eventTypeId: event.eventTypeId } : {}),
  })
  if (claim.status === 'existing') return describeReceipt(claim.receipt)
  if (claim.status === 'stale_slot') return staleSlot()
  if (claim.status === 'unavailable') return bookingUnavailable()
  if (claim.status === 'already_scheduled')
    return bookingResult(
      'already_scheduled',
      'This attendee already has an upcoming booking or an unresolved request. Check their email or contact Quantum Digital before trying again.',
    )
  if (claim.status !== 'claimed' || !config || !event)
    throw new Error('Booking claim is unavailable.')

  const { receipt, attendee } = claim
  const provider = await createCalBookingResult(
    { apiKey: config.apiKey, eventTypeId: event.eventTypeId },
    receipt.start,
    { ...attendee, timeZone: receipt.timeZone },
    receipt.reference,
  )
  if (provider.status === 'unknown') return describeReceipt(receipt)

  try {
    const saved = await intakeRequest<McpBookingFinish>({
      operation: 'mcp-finish-booking',
      bookingId: receipt.reference,
      result:
        provider.status === 'rejected' ? { status: 'rejected' } : provider,
    })
    if (saved.status === 'recorded') return describeReceipt(saved.receipt)
    if (saved.status === 'released' && provider.status === 'rejected')
      return provider.staleSlot
        ? staleSlot()
        : bookingResult(
            'unavailable',
            'Cal.com declined the request. Check availability or contact Quantum Digital.',
          )
  } catch {
    console.error('MCP booking outcome could not be saved.')
  }
  return describeReceipt(receipt)
}

import { env } from 'cloudflare:workers'
import { z } from 'zod'
import {
  addCalendarDays,
  bookingSearchDays,
  calendarDateInZone,
  nextMonday,
  type BookingOffer,
  type BookingPreference,
  type MeetingDuration,
} from '../../shared/booking'

const base = 'https://api.cal.com/v2'
const slotsSchema = z.object({
  status: z.literal('success'),
  data: z.record(
    z.string(),
    z.array(z.object({ start: z.iso.datetime({ offset: true }) })),
  ),
})
const resultSchema = z.object({
  status: z.literal('success'),
  data: z.object({
    uid: z.string().min(1),
    status: z.enum(['accepted', 'pending']),
  }),
})

export function calBookingConfig() {
  const apiKey = env.CAL_API_KEY?.trim()
  const events = [
    { durationMinutes: 15, eventTypeId: Number(env.CAL_EVENT_TYPE_ID_15) },
    { durationMinutes: 30, eventTypeId: Number(env.CAL_EVENT_TYPE_ID) },
    { durationMinutes: 60, eventTypeId: Number(env.CAL_EVENT_TYPE_ID_60) },
  ] as const
  const configured = events.filter(
    ({ eventTypeId }) => Number.isSafeInteger(eventTypeId) && eventTypeId > 0,
  )
  return apiKey && configured.length ? { apiKey, events: configured } : null
}

type CalBookingConfig = { apiKey: string; eventTypeId: number }
type CalMeeting = CalBookingConfig & { durationMinutes: MeetingDuration }

export async function checkMeetingAvailability(
  config: CalMeeting,
  timeZone: string,
  { date, nextWeek, time, period = 'any' }: BookingPreference,
  now = new Date(),
): Promise<BookingOffer> {
  const localDate = calendarDateInZone(timeZone)
  const today = localDate(now)
  const lastDay = addCalendarDays(today, bookingSearchDays)
  if (date && (date < today || date > lastDay))
    return { status: 'outside_window' }
  const first =
    date ?? (nextWeek ? nextMonday(today) : addCalendarDays(today, 1))
  const last = date ?? (nextWeek ? addCalendarDays(first, 6) : lastDay)
  // Pad UTC boundaries to cover the full range of visitor time zones.
  const query = new URLSearchParams({
    eventTypeId: String(config.eventTypeId),
    start: new Date(
      Math.max(
        now.getTime(),
        Date.parse(`${addCalendarDays(first, -1)}T00:00:00Z`),
      ),
    ).toISOString(),
    end: `${addCalendarDays(last, 2)}T00:00:00Z`,
    format: 'range',
  })
  const timeInZone = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  try {
    const response = await fetch(`${base}/slots?${query}`, {
      headers: {
        'cal-api-version': '2024-09-04',
        Authorization: `Bearer ${config.apiKey}`,
      },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return { status: 'unavailable' }
    const { data } = slotsSchema.parse(await response.json())
    const starts = [
      ...new Set(
        Object.values(data).flatMap((slots) =>
          slots.map(({ start }) => new Date(start).toISOString()),
        ),
      ),
    ]
    starts.sort()
    const matches = starts.flatMap((start) => {
      const instant = new Date(start)
      if (instant <= now) return []
      const day = localDate(instant)
      if (day < first || day > last) return []
      const localTime = timeInZone.format(instant)
      const hour = Number(localTime.slice(0, 2))
      if (time && localTime !== time) return []
      if (
        !time &&
        ((period === 'morning' && hour >= 12) ||
          (period === 'afternoon' && (hour < 12 || hour >= 18)))
      )
        return []
      return [{ day, start }]
    })
    const nextDay = matches[0]?.day
    if (!nextDay)
      return { status: 'empty', date: first, through: last, timeZone, time }
    return {
      status: 'available',
      date: nextDay,
      timeZone,
      eventTypeId: config.eventTypeId,
      durationMinutes: config.durationMinutes,
      starts: matches
        .filter(({ day }) => day === nextDay)
        .map(({ start }) => start),
    }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function createCalBooking(
  config: CalBookingConfig,
  start: string,
  attendee: { name: string; email: string; timeZone: string },
): Promise<'accepted' | 'pending' | 'rejected' | 'unknown'> {
  try {
    const response = await fetch(`${base}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'cal-api-version': '2026-02-25',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        eventTypeId: config.eventTypeId,
        start,
        attendee,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok)
      return [400, 401, 403, 404, 409, 422, 429].includes(response.status)
        ? 'rejected'
        : 'unknown'
    const parsed = resultSchema.safeParse(await response.json())
    return parsed.success ? parsed.data.data.status : 'unknown'
  } catch {
    return 'unknown'
  }
}

import { env } from 'cloudflare:workers'
import { z } from 'zod'
import {
  addCalendarDays,
  bookingSearchDays,
  bookingWeekdays,
  calendarDateInZone,
  nextMonday,
  weekdayIndex,
  type BookingOffer,
  type BookingPreference,
  type MeetingDuration,
} from '../../shared/booking'
import { isLatvianPublicHoliday } from './latvia-holidays'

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

export async function listMeetingStarts(
  config: CalBookingConfig,
  timeZone: string,
  first: string,
  last: string,
  now: Date,
  signal?: AbortSignal,
) {
  const localDate = calendarDateInZone(timeZone)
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
  const timeout = AbortSignal.timeout(8000)
  const response = await fetch(`${base}/slots?${query}`, {
    headers: {
      'cal-api-version': '2024-09-04',
      Authorization: `Bearer ${config.apiKey}`,
    },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) throw new Error('Cal.com availability is unavailable.')

  const { data } = slotsSchema.parse(await response.json())
  const starts = [
    ...new Set(
      Object.values(data).flatMap((slots) =>
        slots.map(({ start }) => new Date(start).toISOString()),
      ),
    ),
  ]
  starts.sort()
  return starts.flatMap((start) => {
    const instant = new Date(start)
    if (instant <= now) return []
    const day = localDate(instant)
    return day >= first && day <= last ? [{ day, start }] : []
  })
}

export async function checkMeetingAvailability(
  config: CalMeeting,
  timeZone: string,
  { date, weekday, nextWeek, time, period = 'any' }: BookingPreference,
  now = new Date(),
): Promise<BookingOffer> {
  const localDate = calendarDateInZone(timeZone)
  const today = localDate(now)
  const lastDay = addCalendarDays(today, bookingSearchDays)
  const weekStart = nextWeek ? nextMonday(today) : today
  const requestedDate =
    date ??
    (weekday &&
      addCalendarDays(
        weekStart,
        (bookingWeekdays.indexOf(weekday) - weekdayIndex(weekStart) + 7) % 7,
      ))
  if (requestedDate && (requestedDate < today || requestedDate > lastDay))
    return { status: 'outside_window' }
  const first =
    requestedDate ?? (nextWeek ? weekStart : addCalendarDays(today, 1))
  const last = requestedDate ?? (nextWeek ? addCalendarDays(first, 6) : lastDay)
  const timeInZone = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  try {
    const localStarts = (
      await listMeetingStarts(config, timeZone, first, last, now)
    ).map(({ day, start }) => ({
      day,
      start,
      localTime: timeInZone.format(new Date(start)),
    }))
    const matches = localStarts.filter(({ localTime }) => {
      const hour = Number(localTime.slice(0, 2))
      if (time) return localTime === time
      if (period === 'morning') return hour < 12
      if (period === 'afternoon') return hour >= 12 && hour < 18
      return true
    })
    const nextDay = matches[0]?.day
    if (!nextDay) {
      let closedDay: 'public_holiday' | 'weekend' | undefined
      if (requestedDate && !localStarts.length) {
        if (isLatvianPublicHoliday(requestedDate)) closedDay = 'public_holiday'
        else if ([0, 6].includes(weekdayIndex(requestedDate)))
          closedDay = 'weekend'
      }
      return {
        status: 'empty',
        date: first,
        through: last,
        timeZone,
        time,
        closedDay,
      }
    }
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

export async function checkWorkshopAvailability(
  timeZone: string,
  preference: Omit<BookingPreference, 'durationMinutes'>,
  locale: 'en' | 'lv',
  now = new Date(),
) {
  const apiKey = env.CAL_WORKSHOP_API_KEY?.trim() || env.CAL_API_KEY?.trim()
  const eventTypeId = Number(env.CAL_WORKSHOP_EVENT_TYPE_ID)
  if (!apiKey || !Number.isSafeInteger(eventTypeId) || eventTypeId < 1)
    return { status: 'unavailable' as const }

  const offer = await checkMeetingAvailability(
    { apiKey, eventTypeId, durationMinutes: 60 },
    timeZone,
    preference,
    now,
  )
  if (offer.status !== 'available') return offer
  const formatTime = new Intl.DateTimeFormat(
    locale === 'lv' ? 'lv-LV' : 'en-GB',
    {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    },
  )
  return {
    status: offer.status,
    date: offer.date,
    timeZone: offer.timeZone,
    times: offer.starts
      .slice(0, 5)
      .map((start) => formatTime.format(new Date(start))),
  }
}

export async function createCalBooking(
  config: CalBookingConfig,
  start: string,
  attendee: { name: string; email: string; timeZone: string },
): Promise<'accepted' | 'pending' | 'rejected' | 'unknown'> {
  const result = await createCalBookingResult(config, start, attendee)
  return result.status
}

type CalBookingResult =
  | { status: 'accepted' | 'pending'; uid: string }
  | { status: 'rejected'; staleSlot: boolean }
  | { status: 'unknown' }

const calErrorSchema = z.object({
  error: z.object({ message: z.string() }),
})

export async function createCalBookingResult(
  config: CalBookingConfig,
  start: string,
  attendee: { name: string; email: string; timeZone: string },
  reference?: string,
): Promise<CalBookingResult> {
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
        ...(reference
          ? { metadata: { quantumDigitalMcpBooking: reference } }
          : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) {
      if (![400, 401, 403, 404, 409, 422, 429].includes(response.status))
        return { status: 'unknown' }
      let staleSlot = response.status === 409
      if (reference && [400, 422].includes(response.status)) {
        const parsed = calErrorSchema.safeParse(
          await response.json().catch(() => null),
        )
        staleSlot =
          parsed.success &&
          /not available|already (?:has (?:a )?booking|booked)|slot (?:is )?unavailable/i.test(
            parsed.data.error.message,
          )
      }
      return { status: 'rejected', staleSlot }
    }
    const parsed = resultSchema.safeParse(await response.json())
    return parsed.success ? parsed.data.data : { status: 'unknown' }
  } catch {
    return { status: 'unknown' }
  }
}

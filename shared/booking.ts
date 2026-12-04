import type { UIMessage } from 'ai'
import { z } from 'zod'

export const dateSchema = z.iso.date()
export const startSchema = z.iso.datetime()
export const bookingDetailsSchema = z.object({
  start: startSchema,
  name: z.string().trim().min(1, 'Please tell me your name.').max(120),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email('Please provide a valid email address.')),
})
export const bookingSearchDays = 14
const localTimeSchema = z.iso.time({ precision: -1 })
const meetingDurations = [15, 30, 60] as const
export const bookingWeekdays = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const
export type MeetingDuration = (typeof meetingDurations)[number]
export const bookingPreferenceSchema = z.object({
  period: z.enum(['morning', 'afternoon', 'any']).optional(),
  date: dateSchema.optional(),
  weekday: z.enum(bookingWeekdays).optional(),
  nextWeek: z.boolean().optional(),
  time: localTimeSchema.optional(),
  durationMinutes: z.number().int().positive().optional(),
})
export type BookingPreference = z.infer<typeof bookingPreferenceSchema>
export const timeZoneSchema = z
  .string()
  .max(80)
  .refine((value) => {
    if (!/^[a-z][a-z0-9_+/-]*$/i.test(value)) return false
    try {
      Intl.DateTimeFormat('en', { timeZone: value })
      return true
    } catch {
      return false
    }
  })

export const bookingOfferSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('available'),
    date: dateSchema,
    timeZone: timeZoneSchema,
    eventTypeId: z.number().int().positive(),
    durationMinutes: z.literal(meetingDurations).optional(),
    starts: z.array(startSchema).min(1),
  }),
  z.object({
    status: z.literal('empty'),
    date: dateSchema,
    through: dateSchema.optional(),
    timeZone: timeZoneSchema,
    time: localTimeSchema.optional(),
    closedDay: z.enum(['weekend', 'public_holiday']).optional(),
  }),
  z.object({ status: z.literal('outside_window') }),
  z.object({ status: z.literal('unsupported_duration') }),
  z.object({ status: z.literal('unavailable') }),
])
export type BookingOffer = z.infer<typeof bookingOfferSchema>

export const bookingReceiptSchema = z.object({
  status: z.enum(['unknown', 'accepted', 'pending']),
  start: startSchema,
  timeZone: timeZoneSchema,
})
export type BookingReceipt = z.infer<typeof bookingReceiptSchema>

export function calendarDateInZone(timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return (date: Date) => {
    const parts = formatter.formatToParts(date)
    const part = (type: string) =>
      parts.find((value) => value.type === type)?.value
    return `${part('year')}-${part('month')}-${part('day')}`
  }
}

export function addCalendarDays(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function weekdayIndex(day: string) {
  return new Date(`${day}T00:00:00Z`).getUTCDay()
}

export function nextMonday(day: string) {
  return addCalendarDays(day, 7 - ((weekdayIndex(day) + 6) % 7))
}

export function latestBookingOffer(messages: UIMessage[]) {
  for (let index = messages.length - 1; index >= 0; index--) {
    const parts = messages[index].parts
    for (let position = parts.length - 1; position >= 0; position--) {
      const part = parts[position]
      if (
        part.type === 'tool-checkMeetingAvailability' &&
        part.state === 'output-available'
      )
        return part
    }
  }
}

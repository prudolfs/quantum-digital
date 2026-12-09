import { z } from 'zod'
import { bookingDetailsSchema, dateSchema, timeZoneSchema } from './booking'

export const mcpAttendeeSchema = bookingDetailsSchema.omit({ start: true })
export const mcpConnectionSchema = z.strictObject({
  attendee: mcpAttendeeSchema.optional(),
})

export const mcpQuestionSchema = z.object({
  question: z.string().trim().min(1).max(1600),
})
export const mcpAvailabilitySchema = z.object({
  from: dateSchema.describe('First local calendar date, inclusive'),
  through: dateSchema.describe('Last local calendar date, inclusive'),
  timeZone: timeZoneSchema.describe('IANA time zone, for example Europe/Riga'),
})

export const mcpConnectionLimits = {
  lifetime: 60 * 60_000,
  issueByIp: 5,
  issueTotal: 60,
  bookingWindow: 24 * 60 * 60_000,
  bookingByEmail: 3,
  bookingTotal: 12,
}

export const mcpTokenPattern = /^qdmcp_[a-f0-9]{64}$/

export type McpConnection = { token: string; expiresAt: number }

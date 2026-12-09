import { ConvexError, v } from 'convex/values'
import { bookingDetailsSchema } from '../shared/booking'
import type {
  McpBookingClaim,
  McpBookingFinish,
  McpBookingReceipt,
} from '../shared/mcp-booking'
import { mcpConnectionLimits } from '../shared/mcp-connection'
import type { Doc } from './_generated/dataModel'
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
} from './_generated/server'
import { consumeRate } from './inquiries'
import { activeGrant } from './mcpGrants'

const minimumReviewDelay = 2 * 60_000
const receiptRetention = 30 * 24 * 60 * 60_000
const acceptedResult = v.object({
  status: v.union(v.literal('accepted'), v.literal('pending')),
  uid: v.string(),
})

function receipt(booking: Doc<'mcpBookings'>): McpBookingReceipt {
  return {
    reference: booking._id,
    status: booking.status,
    start: booking.start,
    timeZone: booking.timeZone,
  }
}

// Only an operator can add an attendee after verifying the inbox and delegation.
export const allowVerifiedAttendee = internalMutation({
  args: { name: v.string(), email: v.string() },
  handler: async (ctx, args) => {
    const parsed = bookingDetailsSchema.omit({ start: true }).safeParse(args)
    if (!parsed.success)
      throw new ConvexError('Invalid verified attendee details.')
    const { name, email } = parsed.data
    const normalizedEmail = email.toLowerCase()
    const existing = await ctx.db
      .query('mcpBookingAttendees')
      .withIndex('by_email', (index) => index.eq('email', normalizedEmail))
      .unique()
    if (existing) {
      if (existing.name !== name)
        throw new ConvexError(
          'That email is already bound to another attendee name.',
        )
      return existing._id
    }
    return ctx.db.insert('mcpBookingAttendees', {
      name,
      email: normalizedEmail,
      verifiedAt: Date.now(),
    })
  },
})

export const claim = internalMutation({
  args: {
    tokenHash: v.string(),
    slotId: v.string(),
    eventTypeId: v.optional(v.number()),
  },
  handler: async (
    ctx,
    { tokenHash, slotId, eventTypeId },
  ): Promise<McpBookingClaim> => {
    const grant = await activeGrant(ctx, tokenHash)
    if (!grant?.scopes.includes('booking'))
      throw new ConvexError('MCP_GRANT_UNAVAILABLE')
    const legacyAttendee = grant.bookingAttendeeId
      ? await ctx.db.get(grant.bookingAttendeeId)
      : null
    const attendee = grant.attendee ?? legacyAttendee
    if (!attendee) throw new ConvexError('MCP_GRANT_UNAVAILABLE')

    const existing = await ctx.db
      .query('mcpBookings')
      .withIndex('by_grant', (index) => index.eq('grantId', grant._id))
      .unique()
    if (existing) return { status: 'existing', receipt: receipt(existing) }
    if (eventTypeId === undefined) return { status: 'unavailable' }
    const now = Date.now()
    const slot = grant.slots.find((entry) => entry.id === slotId)
    if (
      !slot ||
      slot.expiresAt <= now ||
      Date.parse(slot.start) <= now ||
      slot.eventTypeId !== eventTypeId
    )
      return { status: 'stale_slot' }

    // Keep an ambiguous attempt blocked even if the original grant expired or
    // the visitor got a new token. Future confirmed requests also block duplicates.
    const email = attendee.email
    const startBoundary = new Date(now).toISOString()
    const legacy =
      legacyAttendee ??
      (await ctx.db
        .query('mcpBookingAttendees')
        .withIndex('by_email', (index) => index.eq('email', email))
        .unique())
    const publicUnresolved = await ctx.db
      .query('mcpBookings')
      .withIndex('by_email_status', (index) =>
        index.eq('attendeeEmail', email).eq('status', 'unknown'),
      )
      .first()
    const publicUpcoming = await ctx.db
      .query('mcpBookings')
      .withIndex('by_email_start', (index) =>
        index.eq('attendeeEmail', email).gte('start', startBoundary),
      )
      .first()
    const legacyUnresolved =
      legacy &&
      (await ctx.db
        .query('mcpBookings')
        .withIndex('by_attendee_status', (index) =>
          index.eq('attendeeId', legacy._id).eq('status', 'unknown'),
        )
        .first())
    const legacyUpcoming =
      legacy &&
      (await ctx.db
        .query('mcpBookings')
        .withIndex('by_attendee_start', (index) =>
          index.eq('attendeeId', legacy._id).gte('start', startBoundary),
        )
        .first())
    if (
      publicUnresolved ||
      publicUpcoming ||
      legacyUnresolved ||
      legacyUpcoming
    )
      return {
        status: grant.publicConnection ? 'unavailable' : 'already_scheduled',
      }

    if (grant.publicConnection) {
      const { bookingByEmail, bookingTotal, bookingWindow } =
        mcpConnectionLimits
      const emailDigest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(email),
      )
      const emailHash = Array.from(new Uint8Array(emailDigest), (byte) =>
        byte.toString(16).padStart(2, '0'),
      ).join('')
      await consumeRate(
        ctx,
        `mcp:book:email:${emailHash}`,
        bookingByEmail,
        bookingWindow,
        'MCP_BOOKING_LIMIT',
      )
      await consumeRate(
        ctx,
        'mcp:book:total',
        bookingTotal,
        bookingWindow,
        'MCP_BOOKING_LIMIT',
      )
    }

    const { start, timeZone } = slot
    const reference = await ctx.db.insert('mcpBookings', {
      grantId: grant._id,
      ...(legacyAttendee
        ? { attendeeId: legacyAttendee._id }
        : { attendeeEmail: email }),
      slotId,
      eventTypeId,
      start,
      timeZone,
      attemptedAt: now,
      status: 'unknown',
    })
    return {
      status: 'claimed',
      receipt: { reference, status: 'unknown', start, timeZone },
      attendee: { name: attendee.name, email: attendee.email },
    }
  },
})

async function release(ctx: MutationCtx, booking: Doc<'mcpBookings'>) {
  const grant = await ctx.db.get(booking.grantId)
  if (grant)
    await ctx.db.patch(grant._id, {
      slots: grant.slots.filter(({ id }) => id !== booking.slotId),
    })
  await ctx.db.delete(booking._id)
}

async function settle(
  ctx: MutationCtx,
  booking: Doc<'mcpBookings'>,
  result:
    | { status: 'accepted' | 'pending'; uid: string }
    | { status: 'rejected' },
): Promise<McpBookingFinish> {
  if (booking.status !== 'unknown')
    return { status: 'recorded', receipt: receipt(booking) }
  if (result.status === 'rejected') {
    await release(ctx, booking)
    return { status: 'released' }
  }
  const uid = result.uid.trim()
  if (!uid || uid.length > 200)
    throw new ConvexError('Missing Cal.com booking UID.')
  await ctx.db.patch(booking._id, { status: result.status, uid })
  return {
    status: 'recorded',
    receipt: { ...receipt(booking), status: result.status },
  }
}

export const finish = internalMutation({
  args: {
    bookingId: v.id('mcpBookings'),
    result: v.union(
      acceptedResult,
      v.object({ status: v.literal('rejected') }),
    ),
  },
  handler: async (ctx, { bookingId, result }): Promise<McpBookingFinish> => {
    const booking = await ctx.db.get(bookingId)
    return booking ? settle(ctx, booking, result) : { status: 'released' }
  },
})

export const review = internalQuery({
  args: { bookingId: v.id('mcpBookings') },
  handler: async (ctx, { bookingId }) => {
    const booking = await ctx.db.get(bookingId)
    if (!booking) return null
    const attendee = booking.attendeeId
      ? await ctx.db.get(booking.attendeeId)
      : null
    return {
      ...receipt(booking),
      attemptedAt: booking.attemptedAt,
      eventTypeId: booking.eventTypeId,
      attendeeEmail: booking.attendeeEmail ?? attendee?.email,
      uid: booking.uid,
    }
  },
})

// The operator checks Cal.com for the reference before resolving an unknown attempt.
export const reconcile = internalMutation({
  args: {
    bookingId: v.id('mcpBookings'),
    outcome: v.union(
      acceptedResult,
      v.object({ status: v.literal('not_created') }),
    ),
  },
  handler: async (ctx, { bookingId, outcome }) => {
    const booking = await ctx.db.get(bookingId)
    if (
      !booking ||
      booking.status !== 'unknown' ||
      Date.now() - booking.attemptedAt < minimumReviewDelay
    )
      throw new ConvexError('This booking is not ready for reconciliation.')
    return settle(
      ctx,
      booking,
      outcome.status === 'not_created' ? { status: 'rejected' } : outcome,
    )
  },
})

export const prune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = new Date(Date.now() - receiptRetention).toISOString()
    for (const status of ['accepted', 'pending'] as const) {
      const old = await ctx.db
        .query('mcpBookings')
        .withIndex('by_status_start', (index) =>
          index.eq('status', status).lt('start', cutoff),
        )
        .take(100)
      for (const booking of old) await ctx.db.delete(booking._id)
    }
  },
})

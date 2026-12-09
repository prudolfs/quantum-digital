import { ConvexError, v } from 'convex/values'
import {
  mcpAttendeeSchema,
  mcpConnectionLimits,
} from '../shared/mcp-connection'
import {
  internalMutation,
  internalQuery,
  type QueryCtx,
} from './_generated/server'
import { consumeRate, reserveDailyGeneration } from './inquiries'
import { mcpReadScope, mcpScope, mcpSlot } from './mcpValidators'

const dayMs = 86_400_000
const slotLifetime = 10 * 60_000

function findGrant(ctx: QueryCtx, tokenHash: string) {
  return ctx.db
    .query('mcpGrants')
    .withIndex('by_token', (index) => index.eq('tokenHash', tokenHash))
    .unique()
}

export async function activeGrant(ctx: QueryCtx, tokenHash: string) {
  const grant = await findGrant(ctx, tokenHash)
  return grant && !grant.revokedAt && grant.expiresAt > Date.now()
    ? grant
    : null
}

export const issue = internalMutation({
  args: {
    tokenHash: v.string(),
    scopes: v.array(mcpScope),
    minutes: v.number(),
    bookingAttendeeId: v.optional(v.id('mcpBookingAttendees')),
  },
  handler: async (ctx, { tokenHash, scopes, minutes, bookingAttendeeId }) => {
    if (
      !/^[a-f0-9]{64}$/.test(tokenHash) ||
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 1440 ||
      !scopes.length ||
      new Set(scopes).size !== scopes.length ||
      (await findGrant(ctx, tokenHash))
    )
      throw new ConvexError('Invalid pilot grant.')

    if (scopes.includes('booking')) {
      if (
        !scopes.includes('availability') ||
        !bookingAttendeeId ||
        !(await ctx.db.get(bookingAttendeeId))
      )
        throw new ConvexError(
          'Booking requires availability and a verified attendee.',
        )
    } else if (bookingAttendeeId) {
      throw new ConvexError('Only booking grants can have an attendee.')
    }

    return ctx.db.insert('mcpGrants', {
      tokenHash,
      scopes,
      expiresAt: Date.now() + minutes * 60_000,
      usage: { ask: 0, availability: 0 },
      exchanges: [],
      slots: [],
      ...(bookingAttendeeId ? { bookingAttendeeId } : {}),
    })
  },
})

export const connect = internalMutation({
  args: {
    tokenHash: v.string(),
    ipHash: v.string(),
    attendee: v.optional(v.object({ name: v.string(), email: v.string() })),
  },
  handler: async (ctx, { tokenHash, ipHash, attendee }) => {
    const identity = attendee && mcpAttendeeSchema.parse(attendee)
    if (
      !/^[a-f0-9]{64}$/.test(tokenHash) ||
      !/^[a-f0-9]{64}$/.test(ipHash) ||
      (await findGrant(ctx, tokenHash))
    )
      throw new ConvexError('Invalid connection.')

    const { issueByIp, issueTotal, lifetime } = mcpConnectionLimits
    await consumeRate(
      ctx,
      `mcp:connect:ip:${ipHash}`,
      issueByIp,
      lifetime,
      'MCP_CONNECTION_LIMIT',
    )
    await consumeRate(
      ctx,
      'mcp:connect:total',
      issueTotal,
      lifetime,
      'MCP_CONNECTION_LIMIT',
    )
    const expiresAt = Date.now() + lifetime
    await ctx.db.insert('mcpGrants', {
      tokenHash,
      publicConnection: true,
      scopes: identity
        ? ['ask', 'availability', 'booking']
        : ['ask', 'availability'],
      expiresAt,
      usage: { ask: 0, availability: 0 },
      exchanges: [],
      slots: [],
      ...(identity && {
        attendee: { ...identity, email: identity.email.toLowerCase() },
      }),
    })
    return { expiresAt }
  },
})

export const disconnect = internalMutation({
  args: { tokenHash: v.string() },
  handler: async (ctx, { tokenHash }) => {
    const grant = await activeGrant(ctx, tokenHash)
    if (grant?.publicConnection)
      await ctx.db.patch(grant._id, {
        revokedAt: Date.now(),
        exchanges: [],
        slots: [],
        attendee: undefined,
      })
  },
})

export const revoke = internalMutation({
  args: { grantId: v.id('mcpGrants') },
  handler: async (ctx, { grantId }) => {
    const grant = await ctx.db.get(grantId)
    if (grant && !grant.revokedAt)
      await ctx.db.patch(grantId, {
        revokedAt: Date.now(),
        exchanges: [],
        slots: [],
      })
  },
})

export const authorize = internalQuery({
  args: { tokenHash: v.string(), publicEnabled: v.optional(v.boolean()) },
  handler: async (ctx, { tokenHash, publicEnabled }) => {
    const grant = await activeGrant(ctx, tokenHash)
    if (grant?.publicConnection && !publicEnabled) return { scopes: [] }
    return { scopes: grant?.scopes ?? [] }
  },
})

export const reserve = internalMutation({
  args: { tokenHash: v.string(), scope: mcpReadScope },
  handler: async (ctx, { tokenHash, scope }) => {
    const grant = await activeGrant(ctx, tokenHash)
    if (!grant?.scopes.includes(scope))
      throw new ConvexError('MCP_GRANT_UNAVAILABLE')
    const isAsk = scope === 'ask'
    if (grant.usage[scope] >= (isAsk ? 8 : 20))
      throw new ConvexError('MCP_USAGE_LIMIT')
    if (isAsk && grant.askLease && grant.askLease.until > Date.now())
      throw new ConvexError('MCP_ASK_BUSY')

    const day = new Date().toISOString().slice(0, 10)
    await consumeRate(
      ctx,
      `mcp:${scope}:${day}`,
      isAsk ? 40 : 150,
      dayMs,
      'MCP_USAGE_LIMIT',
    )
    const usage = { ...grant.usage, [scope]: grant.usage[scope] + 1 }
    if (!isAsk) {
      await ctx.db.patch(grant._id, { usage })
      return null
    }

    await reserveDailyGeneration(ctx)
    const leaseId = crypto.randomUUID()
    await ctx.db.patch(grant._id, {
      usage,
      askLease: { id: leaseId, until: Date.now() + 60_000 },
    })
    return { leaseId, exchanges: grant.exchanges }
  },
})

export const finishAsk = internalMutation({
  args: {
    tokenHash: v.string(),
    leaseId: v.string(),
    exchange: v.optional(
      v.object({ question: v.string(), answer: v.string() }),
    ),
  },
  handler: async (ctx, { tokenHash, leaseId, exchange }) => {
    const grant = await activeGrant(ctx, tokenHash)
    if (!grant || grant.askLease?.id !== leaseId) return false
    await ctx.db.patch(grant._id, {
      askLease: undefined,
      ...(exchange
        ? { exchanges: [...grant.exchanges, exchange].slice(-4) }
        : {}),
    })
    return true
  },
})

export const recordSlots = internalMutation({
  args: { tokenHash: v.string(), slots: v.array(mcpSlot) },
  handler: async (ctx, { tokenHash, slots }) => {
    const grant = await activeGrant(ctx, tokenHash)
    if (!grant?.scopes.includes('availability'))
      throw new ConvexError('MCP_GRANT_UNAVAILABLE')
    if (slots.length > 12) throw new ConvexError('Too many slots.')
    const now = Date.now()
    const issued = slots
      .filter(({ start }) => Date.parse(start) > now)
      .map((slot) => ({
        ...slot,
        expiresAt: Math.min(
          now + slotLifetime,
          grant.expiresAt,
          Date.parse(slot.start),
        ),
      }))
    await ctx.db.patch(grant._id, {
      slots: [
        ...grant.slots.filter(({ expiresAt }) => expiresAt > now),
        ...issued,
      ].slice(-240),
    })
    return issued.map(({ id, start, timeZone, expiresAt }) => ({
      id,
      start,
      timeZone,
      expiresAt,
    }))
  },
})

export const prune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const expired = await ctx.db
      .query('mcpGrants')
      .withIndex('by_expiry', (index) => index.lte('expiresAt', Date.now()))
      .take(100)
    for (const grant of expired) await ctx.db.delete(grant._id)
  },
})

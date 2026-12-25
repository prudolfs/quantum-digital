import { v } from 'convex/values'
import { internal } from './_generated/api'
import {
  internalAction,
  internalMutation,
  internalQuery,
} from './_generated/server'

const orderArg = { orderId: v.id('workshopOrders') }
const linkArgs = {
  ...orderArg,
  eventTypeId: v.number(),
  linkId: v.string(),
}

function calHeaders(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'cal-api-version': '2024-09-04',
    'Content-Type': 'application/json',
  }
}

function privateLinks(eventTypeId: number) {
  return `https://api.cal.com/v2/event-types/${eventTypeId}/private-links`
}

function isBookingUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      ['cal.com', 'app.cal.com'].includes(url.host) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

export const claim = internalMutation({
  args: { ...orderArg, eventTypeId: v.number() },
  handler: async (ctx, { orderId, eventTypeId }) => {
    const order = await ctx.db.get(orderId)
    if (
      order?.status !== 'paid' ||
      order.refundedAt !== undefined ||
      order.bookingState !== 'queued'
    )
      return false
    await ctx.db.patch(orderId, {
      bookingState: 'creating',
      bookingEventTypeId: eventTypeId,
      bookingAttemptedAt: Date.now(),
    })
    await ctx.scheduler.runAfter(30_000, internal.workshopCal.flagStalledLink, {
      orderId,
    })
    return true
  },
})

export const flagStalledLink = internalMutation({
  args: orderArg,
  handler: async (ctx, { orderId }) => {
    const order = await ctx.db.get(orderId)
    if (order?.bookingState === 'creating')
      await ctx.db.patch(orderId, { bookingState: 'review' })
  },
})

export const finishLink = internalMutation({
  args: {
    ...orderArg,
    link: v.optional(
      v.object({
        eventTypeId: v.number(),
        linkId: v.string(),
        bookingUrl: v.string(),
      }),
    ),
  },
  handler: async (ctx, { orderId, link }) => {
    const order = await ctx.db.get(orderId)
    if (!order || order.bookingLinkId) return
    if (!link) {
      if (order.bookingState === 'queued' || order.bookingState === 'creating')
        await ctx.db.patch(orderId, { bookingState: 'review' })
      return
    }
    if (
      !isBookingUrl(link.bookingUrl) ||
      !link.linkId ||
      order.bookingEventTypeId !== link.eventTypeId
    )
      throw new Error('Invalid Cal.com Workshop private link')
    const refunded = order.refundedAt !== undefined
    await ctx.db.patch(orderId, {
      bookingState: refunded ? 'revoking' : 'ready',
      bookingLinkId: link.linkId,
      bookingUrl: link.bookingUrl,
    })
    if (!refunded) {
      await ctx.db.patch(orderId, {
        emailState: order.bookingEmail ? 'queued' : 'failed',
      })
      if (order.bookingEmail)
        await ctx.scheduler.runAfter(0, internal.workshopEmail.send, {
          orderId,
          attempt: 0,
        })
    }
    if (refunded)
      await ctx.scheduler.runAfter(0, internal.workshopCal.revokeLink, {
        orderId,
        eventTypeId: link.eventTypeId,
        linkId: link.linkId,
      })
  },
})

export const createLink = internalAction({
  args: orderArg,
  handler: async (ctx, { orderId }) => {
    const eventTypeId = Number(process.env.CAL_WORKSHOP_EVENT_TYPE_ID)
    const apiKey = process.env.CAL_WORKSHOP_API_KEY?.trim()
    if (!apiKey || !Number.isSafeInteger(eventTypeId) || eventTypeId < 1) {
      console.error('Workshop link configuration missing', { orderId })
      await ctx.runMutation(internal.workshopCal.finishLink, { orderId })
      return
    }
    if (
      !(await ctx.runMutation(internal.workshopCal.claim, {
        orderId,
        eventTypeId,
      }))
    )
      return

    let link:
      | { eventTypeId: number; linkId: string; bookingUrl: string }
      | undefined
    try {
      const response = await fetch(privateLinks(eventTypeId), {
        method: 'POST',
        headers: calHeaders(apiKey),
        body: JSON.stringify({ maxUsageCount: 1 }),
        // Allow slow responses while staying below the 30s stalled-link check.
        signal: AbortSignal.timeout(20_000),
      })
      if (!response.ok) {
        console.error('Workshop link request failed', {
          orderId,
          status: response.status,
        })
      } else {
        const { data } = await response.json()
        if (
          typeof data?.linkId === 'string' &&
          data.linkId &&
          isBookingUrl(data.bookingUrl)
        )
          link = {
            eventTypeId,
            linkId: data.linkId,
            bookingUrl: data.bookingUrl,
          }
        else console.error('Invalid workshop link response', { orderId })
      }
    } catch (error) {
      console.error('Workshop link request interrupted', {
        orderId,
        reason: error instanceof Error ? error.name : 'unknown',
      })
      // Cal.com may have accepted the request. An operator must reconcile it before reissuing.
    }
    await ctx.runMutation(internal.workshopCal.finishLink, { orderId, link })
  },
})

export const finishRevocation = internalMutation({
  args: { ...linkArgs, removed: v.boolean() },
  handler: async (ctx, { orderId, eventTypeId, linkId, removed }) => {
    const order = await ctx.db.get(orderId)
    if (
      order?.refundedAt === undefined ||
      order.bookingLinkId !== linkId ||
      order.bookingEventTypeId !== eventTypeId ||
      order.bookingState === 'revoked'
    )
      return
    await ctx.db.patch(orderId, {
      bookingState: removed ? 'revoked' : 'revoke_review',
    })
  },
})

export const revokeLink = internalAction({
  args: linkArgs,
  handler: async (ctx, args) => {
    const apiKey = process.env.CAL_WORKSHOP_API_KEY?.trim()
    let removed = false
    if (apiKey) {
      try {
        const response = await fetch(
          `${privateLinks(args.eventTypeId)}/${encodeURIComponent(args.linkId)}`,
          {
            method: 'DELETE',
            headers: calHeaders(apiKey),
            signal: AbortSignal.timeout(10_000),
          },
        )
        removed = response.ok
      } catch {
        // The operator can verify whether the link still exists and retry deletion.
      }
    }
    await ctx.runMutation(internal.workshopCal.finishRevocation, {
      ...args,
      removed,
    })
  },
})

export const findOrder = internalQuery({
  args: { sessionId: v.string() },
  handler: (ctx, { sessionId }) =>
    ctx.db
      .query('workshopOrders')
      .withIndex('by_session', (q) => q.eq('sessionId', sessionId))
      .unique(),
})

export const reviewRefund = internalMutation({
  args: orderArg,
  handler: async (ctx, { orderId }) => {
    const order = await ctx.db.get(orderId)
    if (order?.refundedAt === undefined)
      throw new Error('Workshop payment has not been refunded')
    if (order.bookingLinkId && order.bookingState !== 'revoked')
      throw new Error('Verify that the private booking link was revoked first')
    if (
      order.bookingState === 'creating' ||
      (order.bookingState === 'review' && order.bookingAttemptedAt)
    )
      throw new Error('Resolve the private link creation attempt first')
    await ctx.db.patch(orderId, { refundReviewedAt: Date.now() })
  },
})

// Call after checking Cal.com for a link created by the original attempt.
export const reconcileMissingLink = internalMutation({
  args: { ...orderArg, noLinkConfirmed: v.literal(true) },
  handler: async (ctx, { orderId }) => {
    const order = await ctx.db.get(orderId)
    if (
      order?.status !== 'paid' ||
      order.bookingLinkId ||
      order.bookingState !== 'review'
    )
      throw new Error(
        'Workshop order does not have a private link to reconcile',
      )
    if (order.refundedAt !== undefined) {
      await ctx.db.patch(orderId, { bookingState: 'revoked' })
      return
    }
    await ctx.db.patch(orderId, { bookingState: 'queued' })
    await ctx.scheduler.runAfter(0, internal.workshopCal.createLink, {
      orderId,
    })
  },
})

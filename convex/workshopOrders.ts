import { matchesWorkshopSession } from '../shared/workshop-order'
import { v } from 'convex/values'
import { internal } from './_generated/api'
import {
  internalMutation,
  internalQuery,
  query,
  type QueryCtx,
} from './_generated/server'
import type {
  WorkshopOrderProof,
  WorkshopOrderStatus,
} from '../shared/workshop-order'

export const localeValidator = v.union(v.literal('en'), v.literal('lv'))

export const create = internalMutation({
  args: {
    receiptHash: v.string(),
    locale: localeValidator,
    priceId: v.string(),
    livemode: v.boolean(),
    amount: v.number(),
  },
  handler: async (ctx, args) => ({
    orderId: await ctx.db.insert('workshopOrders', {
      ...args,
      status: 'pending',
    }),
  }),
})

export const bind = internalMutation({
  args: { orderId: v.id('workshopOrders'), sessionId: v.string() },
  handler: async (ctx, { orderId, sessionId }) => {
    const order = await ctx.db.get(orderId)
    if (
      !order ||
      !matchesWorkshopSession(sessionId, order.livemode ?? false) ||
      (order.sessionId && order.sessionId !== sessionId)
    )
      throw new Error('Invalid workshop order')
    await ctx.db.patch(orderId, { sessionId })
  },
})

const proofValidator = {
  receiptHash: v.string(),
  sessionId: v.string(),
  locale: localeValidator,
}

async function bookingStatus(
  ctx: QueryCtx,
  args: WorkshopOrderProof,
): Promise<WorkshopOrderStatus> {
  const order = await ctx.db
    .query('workshopOrders')
    .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
    .unique()
  if (order?.receiptHash !== args.receiptHash || order.locale !== args.locale)
    return { status: 'unavailable' }
  if (order.refundedAt !== undefined) return { status: 'refunded' }
  if (order.status === 'pending') return { status: 'pending' }
  if (order.bookingState === 'ready' && order.bookingUrl)
    return {
      status: 'ready',
      bookingUrl: order.bookingUrl,
      ...(order.emailState ? { emailState: order.emailState } : {}),
    }
  if (order.bookingState === 'queued' || order.bookingState === 'creating')
    return { status: 'preparing' }
  return { status: 'review' }
}

export const status = internalQuery({
  args: proofValidator,
  handler: bookingStatus,
})
export const watch = query({ args: proofValidator, handler: bookingStatus })

export const recordPayment = internalMutation({
  args: {
    orderId: v.string(),
    sessionId: v.string(),
    amount: v.number(),
    email: v.optional(v.string()),
    currency: v.string(),
    eventId: v.string(),
    livemode: v.boolean(),
    paymentIntentId: v.string(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId('workshopOrders', args.orderId)
    const order = id && (await ctx.db.get(id))
    if (
      !id ||
      !order ||
      (order.livemode ?? false) !== args.livemode ||
      !matchesWorkshopSession(args.sessionId, args.livemode) ||
      order.amount !== args.amount ||
      args.currency !== 'eur'
    )
      return 'invalid'
    if (!order.sessionId) return 'pending'
    if (order.sessionId !== args.sessionId) return 'invalid'
    if (order.status === 'paid' && order.paymentIntentId)
      return order.paymentIntentId === args.paymentIntentId
        ? 'duplicate'
        : 'invalid'
    const refund = await ctx.db
      .query('workshopRefunds')
      .withIndex('by_payment_intent', (q) =>
        q.eq('paymentIntentId', args.paymentIntentId),
      )
      .filter((q) =>
        args.livemode
          ? q.eq(q.field('livemode'), true)
          : q.neq(q.field('livemode'), true),
      )
      .unique()
    await ctx.db.patch(id, {
      status: 'paid',
      bookingEmail: refund ? undefined : args.email,
      eventId: order.eventId ?? args.eventId,
      paidAt: order.paidAt ?? Date.now(),
      paymentIntentId: args.paymentIntentId,
      ...(refund
        ? { refundedAt: refund.refundedAt }
        : { bookingState: 'queued' as const }),
    })
    if (!refund)
      await ctx.scheduler.runAfter(0, internal.workshopCal.createLink, {
        orderId: id,
      })
    return 'paid'
  },
})

export const recordRefund = internalMutation({
  args: { paymentIntentId: v.string(), livemode: v.boolean() },
  handler: async (ctx, { paymentIntentId, livemode }) => {
    const order = await ctx.db
      .query('workshopOrders')
      .withIndex('by_payment_intent', (q) =>
        q.eq('paymentIntentId', paymentIntentId),
      )
      .filter((q) =>
        livemode
          ? q.eq(q.field('livemode'), true)
          : q.neq(q.field('livemode'), true),
      )
      .unique()
    if (!order) {
      const existing = await ctx.db
        .query('workshopRefunds')
        .withIndex('by_payment_intent', (q) =>
          q.eq('paymentIntentId', paymentIntentId),
        )
        .filter((q) =>
          livemode
            ? q.eq(q.field('livemode'), true)
            : q.neq(q.field('livemode'), true),
        )
        .unique()
      if (!existing)
        await ctx.db.insert('workshopRefunds', {
          livemode,
          paymentIntentId,
          refundedAt: Date.now(),
        })
      return
    }
    if (order.refundedAt !== undefined) return
    await ctx.db.patch(order._id, {
      refundedAt: Date.now(),
      bookingEmail: undefined,
      emailState: undefined,
    })
    if (
      order.bookingState === 'ready' &&
      order.bookingLinkId &&
      order.bookingEventTypeId
    ) {
      await ctx.db.patch(order._id, { bookingState: 'revoking' })
      await ctx.scheduler.runAfter(0, internal.workshopCal.revokeLink, {
        orderId: order._id,
        eventTypeId: order.bookingEventTypeId,
        linkId: order.bookingLinkId,
      })
    }
  },
})

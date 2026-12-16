import { v } from 'convex/values'
import { internalMutation, internalQuery } from './_generated/server'

export const localeValidator = v.union(v.literal('en'), v.literal('lv'))

export const create = internalMutation({
  args: {
    receiptHash: v.string(),
    locale: localeValidator,
    priceId: v.string(),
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
    if (!order || (order.sessionId && order.sessionId !== sessionId))
      throw new Error('Invalid workshop order')
    await ctx.db.patch(orderId, { sessionId })
  },
})

export const status = internalQuery({
  args: {
    receiptHash: v.string(),
    sessionId: v.string(),
    locale: localeValidator,
  },
  handler: async (ctx, args) => {
    const order = await ctx.db
      .query('workshopOrders')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .unique()
    return {
      status:
        order?.receiptHash === args.receiptHash && order.locale === args.locale
          ? order.status
          : ('unavailable' as const),
    }
  },
})

export const recordPayment = internalMutation({
  args: {
    orderId: v.string(),
    sessionId: v.string(),
    amount: v.number(),
    currency: v.string(),
    eventId: v.string(),
  },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId('workshopOrders', args.orderId)
    const order = id && (await ctx.db.get(id))
    if (
      !id ||
      !order ||
      order.amount !== args.amount ||
      args.currency !== 'eur'
    )
      return 'invalid'
    if (!order.sessionId) return 'pending'
    if (order.sessionId !== args.sessionId) return 'invalid'
    if (order.status === 'paid') return 'duplicate'
    await ctx.db.patch(id, {
      status: 'paid',
      eventId: args.eventId,
      paidAt: Date.now(),
    })
    return 'paid'
  },
})

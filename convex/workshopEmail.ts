import { v } from 'convex/values'
import { internal } from './_generated/api'
import {
  internalAction,
  internalMutation,
  internalQuery,
} from './_generated/server'
import { workshopEmail } from '../shared/workshop-email'

const orderIdValidator = v.id('workshopOrders')
const retryDelays = [30_000, 120_000, 600_000, 3_600_000]

export const pending = internalQuery({
  args: { orderId: orderIdValidator },
  handler: async (ctx, { orderId }) => {
    const order = await ctx.db.get(orderId)
    if (
      !order ||
      order.status !== 'paid' ||
      order.refundedAt !== undefined ||
      order.bookingState !== 'ready' ||
      order.emailState !== 'queued' ||
      !order.bookingUrl ||
      !order.bookingEmail
    )
      return null
    return {
      to: order.bookingEmail,
      live: order.livemode === true,
      locale: order.locale,
      amount: order.amount,
      url: order.bookingUrl,
    }
  },
})

export const finish = internalMutation({
  args: { orderId: orderIdValidator, attempt: v.number(), sent: v.boolean() },
  handler: async (ctx, { orderId, attempt, sent }) => {
    const order = await ctx.db.get(orderId)
    if (order?.emailState !== 'queued' || order.refundedAt !== undefined) return
    const delay = retryDelays[attempt]
    if (!sent && delay !== undefined) {
      await ctx.scheduler.runAfter(delay, internal.workshopEmail.send, {
        orderId,
        attempt: attempt + 1,
      })
      return
    }
    if (!sent) console.error('Workshop email needs review', { orderId })
    await ctx.db.patch(orderId, {
      emailState: sent ? 'sent' : 'failed',
      bookingEmail: undefined,
    })
  },
})

export const send = internalAction({
  args: { orderId: orderIdValidator, attempt: v.number() },
  handler: async (ctx, { orderId, attempt }): Promise<void> => {
    const order = await ctx.runQuery(internal.workshopEmail.pending, {
      orderId,
    })
    if (!order) return
    const key = process.env.RESEND_API_KEY
    const from = process.env.WORKSHOP_EMAIL_FROM || process.env.ADMIN_EMAIL_FROM
    const site = process.env.SITE_URL
    let sent = false
    try {
      if (key && from && site) {
        const mail = workshopEmail(order.locale, order.amount, order.url, site)
        if (!order.live) mail.subject = '[TEST] ' + mail.subject
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + key,
            'Content-Type': 'application/json',
            'Idempotency-Key': 'workshop-booking/' + orderId,
          },
          body: JSON.stringify({
            from,
            to: [order.to],
            reply_to:
              process.env.WORKSHOP_EMAIL_REPLY_TO ||
              'info@quantumdigital.website',
            ...mail,
          }),
          signal: AbortSignal.timeout(10_000),
        })
        sent = response.ok && typeof (await response.json()).id === 'string'
      }
    } catch {
      // The response may be lost after acceptance. Retry with the same key.
    }
    await ctx.runMutation(internal.workshopEmail.finish, {
      orderId,
      attempt,
      sent,
    })
  },
})

import { v } from 'convex/values'
import { z } from 'zod'
import { internal } from './_generated/api'
import { internalAction, internalMutation } from './_generated/server'

const booking = z.object({
  uid: z.string().min(1),
  eventTypeId: z.number(),
  start: z.iso.datetime({ offset: true }),
  rescheduledFromUid: z.string().nullish(),
  attendees: z.array(z.object({ name: z.string().min(1), email: z.email() })),
  bookingFieldsResponses: z.object({ notes: z.string().trim().min(1) }),
})

export const sync = internalAction({
  args: {},
  handler: async (ctx) => {
    const key = process.env.CAL_WORKSHOP_API_KEY
    const eventTypeId = Number(process.env.CAL_WORKSHOP_EVENT_TYPE_ID)
    if (!key || !Number.isSafeInteger(eventTypeId) || eventTypeId <= 0) return

    const params = new URLSearchParams({
      eventTypeId: String(eventTypeId),
      status: 'unconfirmed,upcoming,past',
      afterStart: new Date(Date.now() - 7 * 86400_000).toISOString(),
      take: '50',
    })
    for (let skip = 0; ; skip += 50) {
      params.set('skip', String(skip))
      const response = await fetch(
        `https://api.cal.com/v2/bookings?${params}`,
        {
          headers: {
            Authorization: `Bearer ${key}`,
            'cal-api-version': '2024-08-13',
          },
          signal: AbortSignal.timeout(15_000),
        },
      )
      if (!response.ok)
        throw new Error(`Cal.com Workshop sync returned ${response.status}.`)
      const { data } = z
        .object({ data: z.array(z.unknown()) })
        .parse(await response.json())
      for (const row of data) {
        const parsed = booking.safeParse(row)
        if (!parsed.success || parsed.data.eventTypeId !== eventTypeId) continue
        const {
          uid,
          start,
          rescheduledFromUid,
          attendees: [attendee],
          bookingFieldsResponses,
        } = parsed.data
        if (!attendee) continue
        await ctx.runMutation(internal.workshopInbox.record, {
          uid,
          start,
          previousUid: rescheduledFromUid ?? undefined,
          name: attendee.name.slice(0, 200),
          email: attendee.email,
          brief: bookingFieldsResponses.notes.slice(0, 8000),
        })
      }
      if (data.length < 50) return
    }
  },
})

export const record = internalMutation({
  args: {
    uid: v.string(),
    previousUid: v.optional(v.string()),
    start: v.string(),
    name: v.string(),
    email: v.string(),
    brief: v.string(),
  },
  handler: async (ctx, { uid, previousUid, start, name, email, brief }) => {
    const find = (key: string) =>
      ctx.db
        .query('workshopInquiryReceipts')
        .withIndex('by_booking', (q) => q.eq('bookingUid', key))
        .unique()
    if (await find(uid)) return
    const previous = previousUid ? await find(previousUid) : null
    if (previous) {
      const inquiry = await ctx.db.get(previous.inquiryId)
      if (inquiry)
        await ctx.db.patch(inquiry._id, {
          workshopStart: start,
          updatedAt: Date.now(),
        })
    }
    const inquiryId =
      previous?.inquiryId ??
      (await ctx.db.insert('inquiries', {
        source: 'workshop',
        name,
        email,
        summary: brief,
        workshopStart: start,
        status: 'new',
        updatedAt: Date.now(),
      }))
    await ctx.db.insert('workshopInquiryReceipts', {
      bookingUid: uid,
      inquiryId,
    })
  },
})

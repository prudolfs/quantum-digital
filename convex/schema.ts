import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'
import { caseFields, serviceFields, settingsFields } from './contentFields'
import { mcpBookingState, mcpScope, mcpSlot } from './mcpValidators'

const fields = {
  name: v.string(),
  email: v.string(),
  summary: v.string(),
  timing: v.optional(v.string()),
  budget: v.optional(v.string()),
}

export default defineSchema({
  workshopOrders: defineTable({
    receiptHash: v.string(),
    locale: v.union(v.literal('en'), v.literal('lv')),
    priceId: v.string(),
    coupon: v.optional(v.string()),
    amount: v.number(),
    status: v.union(v.literal('pending'), v.literal('paid')),
    sessionId: v.optional(v.string()),
    eventId: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    paymentIntentId: v.optional(v.string()),
    refundedAt: v.optional(v.number()),
    refundReviewedAt: v.optional(v.number()),
    bookingState: v.optional(
      v.union(
        v.literal('queued'),
        v.literal('creating'),
        v.literal('ready'),
        v.literal('review'),
        v.literal('revoking'),
        v.literal('revoked'),
        v.literal('revoke_review'),
      ),
    ),
    bookingEventTypeId: v.optional(v.number()),
    bookingAttemptedAt: v.optional(v.number()),
    bookingLinkId: v.optional(v.string()),
    bookingUrl: v.optional(v.string()),
  })
    .index('by_session', ['sessionId'])
    .index('by_payment_intent', ['paymentIntentId']),
  workshopRefunds: defineTable({
    paymentIntentId: v.string(),
    refundedAt: v.number(),
  }).index('by_payment_intent', ['paymentIntentId']),
  mcpGrants: defineTable({
    tokenHash: v.string(),
    scopes: v.array(mcpScope),
    expiresAt: v.number(),
    revokedAt: v.optional(v.number()),
    bookingAttendeeId: v.optional(v.id('mcpBookingAttendees')),
    publicConnection: v.optional(v.literal(true)),
    attendee: v.optional(v.object({ name: v.string(), email: v.string() })),
    usage: v.object({ ask: v.number(), availability: v.number() }),
    askLease: v.optional(v.object({ id: v.string(), until: v.number() })),
    exchanges: v.array(v.object({ question: v.string(), answer: v.string() })),
    slots: v.array(v.object({ ...mcpSlot.fields, expiresAt: v.number() })),
  })
    .index('by_token', ['tokenHash'])
    .index('by_expiry', ['expiresAt']),
  mcpBookingAttendees: defineTable({
    name: v.string(),
    email: v.string(),
    verifiedAt: v.number(),
  }).index('by_email', ['email']),
  mcpBookings: defineTable({
    grantId: v.id('mcpGrants'),
    attendeeId: v.optional(v.id('mcpBookingAttendees')),
    attendeeEmail: v.optional(v.string()),
    slotId: v.string(),
    eventTypeId: v.number(),
    start: v.string(),
    timeZone: v.string(),
    attemptedAt: v.number(),
    status: mcpBookingState,
    uid: v.optional(v.string()),
  })
    .index('by_grant', ['grantId'])
    .index('by_attendee_status', ['attendeeId', 'status'])
    .index('by_attendee_start', ['attendeeId', 'start'])
    .index('by_status_start', ['status', 'start'])
    .index('by_email_status', ['attendeeEmail', 'status'])
    .index('by_email_start', ['attendeeEmail', 'start']),
  chatThreads: defineTable({
    sessionHash: v.string(),
    revision: v.number(),
    updatedAt: v.number(),
    expiresAt: v.number(),
    generatingUntil: v.optional(v.number()),
    bookingReceipts: v.optional(
      v.record(
        v.string(),
        v.object({
          status: v.union(
            v.literal('unknown'),
            v.literal('accepted'),
            v.literal('pending'),
          ),
          start: v.string(),
          timeZone: v.string(),
        }),
      ),
    ),
  })
    .index('by_session', ['sessionHash'])
    .index('by_expiresAt', ['expiresAt']),
  chatMessages: defineTable({
    threadId: v.id('chatThreads'),
    position: v.number(),
    message: v.string(),
  }).index('by_thread', ['threadId', 'position']),
  ownerSetup: defineTable({
    key: v.literal('owner'),
    email: v.string(),
    createdAt: v.number(),
  }).index('by_key', ['key']),
  contentState: defineTable({
    key: v.literal('site'),
    initializedAt: v.number(),
  }).index('by_key', ['key']),
  caseStudies: defineTable({
    draft: v.object(caseFields),
    sortOrder: v.number(),
    version: v.number(),
    updatedAt: v.number(),
    publishedVersion: v.optional(v.number()),
    published: v.optional(
      v.object({ content: v.object(caseFields), sortOrder: v.number() }),
    ),
  }).index('by_slug', ['draft.slug']),
  services: defineTable({
    draft: v.object(serviceFields),
    sortOrder: v.number(),
    version: v.number(),
    updatedAt: v.number(),
    publishedVersion: v.optional(v.number()),
    published: v.optional(
      v.object({ content: v.object(serviceFields), sortOrder: v.number() }),
    ),
  }).index('by_slug', ['draft.id']),
  siteSettings: defineTable({
    key: v.literal('site'),
    draft: v.object(settingsFields),
    published: v.object(settingsFields),
    version: v.number(),
    publishedVersion: v.number(),
    updatedAt: v.number(),
  }).index('by_key', ['key']),
  inquiryDrafts: defineTable({
    ...fields,
    sessionHash: v.string(),
    expiresAt: v.number(),
    inquiryId: v.optional(v.id('inquiries')),
    contactFormId: v.optional(v.string()),
  })
    .index('by_expiresAt', ['expiresAt'])
    .index('by_inquiry', ['inquiryId'])
    .index('by_session_form', ['sessionHash', 'contactFormId']),
  inquiries: defineTable({
    ...fields,
    source: v.literal('chat'),
    status: v.union(
      v.literal('new'),
      v.literal('contacted'),
      v.literal('closed'),
    ),
    updatedAt: v.number(),
  }).index('by_status', ['status']),
  inquiryConversations: defineTable({
    inquiryId: v.id('inquiries'),
    capturedAt: v.number(),
    messages: v.array(
      v.object({
        role: v.union(v.literal('user'), v.literal('assistant')),
        text: v.string(),
      }),
    ),
    summary: v.optional(
      v.object({
        overview: v.string(),
        requirements: v.array(v.string()),
        constraints: v.array(v.string()),
        nextSteps: v.array(v.string()),
        openQuestions: v.array(v.string()),
      }),
    ),
    summaryModel: v.optional(v.string()),
    summarizedAt: v.optional(v.number()),
    summaryRequestId: v.optional(v.string()),
    summaryStartedAt: v.optional(v.number()),
  }).index('by_inquiry', ['inquiryId']),
  rateLimits: defineTable({
    key: v.string(),
    count: v.number(),
    windowStart: v.number(),
  })
    .index('by_key', ['key'])
    .index('by_windowStart', ['windowStart']),
})

import { httpRouter } from 'convex/server'
import { httpAction } from './_generated/server'
import { internal } from './_generated/api'
import { authComponent, createAuth } from './auth'

import { stripeWorkshopWebhook } from './stripeWorkshop'

const http = httpRouter()
authComponent.registerRoutesLazy(http, createAuth)
http.route({
  path: '/stripe/workshop',
  method: 'POST',
  handler: stripeWorkshopWebhook,
})

http.route({
  path: '/intake',
  method: 'POST',
  handler: httpAction(async (ctx, request) => {
    const secret = process.env.INTAKE_BRIDGE_SECRET
    if (
      !secret ||
      secret.length < 32 ||
      request.headers.get('Authorization') !== `Bearer ${secret}`
    ) {
      return new Response('Unauthorized', { status: 401 })
    }
    try {
      const body = await request.json()
      let result
      switch (body.operation) {
        case 'workshop-order-create':
          result = await ctx.runMutation(internal.workshopOrders.create, {
            receiptHash: body.receiptHash,
            locale: body.locale,
            priceId: body.priceId,
            livemode: body.livemode ?? false,
            amount: body.amount,
          })
          break
        case 'workshop-order-bind':
          result = await ctx.runMutation(internal.workshopOrders.bind, {
            orderId: body.orderId,
            sessionId: body.sessionId,
          })
          break
        case 'workshop-order-status':
          result = await ctx.runQuery(internal.workshopOrders.status, {
            receiptHash: body.receiptHash,
            sessionId: body.sessionId,
            locale: body.locale,
          })
          break
        case 'request-rate':
          result = await ctx.runMutation(internal.inquiries.checkRequestRate, {
            kind: body.kind,
            ipHash: body.ipHash,
            ...(body.sessionHash ? { sessionHash: body.sessionHash } : {}),
          })
          break
        case 'generation-reserve':
          result = await ctx.runMutation(
            internal.inquiries.reserveGeneration,
            {},
          )
          break
        case 'mcp-connect':
          result = await ctx.runMutation(internal.mcpGrants.connect, {
            tokenHash: body.tokenHash,
            ipHash: body.ipHash,
            ...(body.attendee === undefined ? {} : { attendee: body.attendee }),
          })
          break
        case 'mcp-disconnect':
          result = await ctx.runMutation(internal.mcpGrants.disconnect, {
            tokenHash: body.tokenHash,
          })
          break
        case 'mcp-authorize':
          result = await ctx.runQuery(internal.mcpGrants.authorize, {
            tokenHash: body.tokenHash,
            ...(body.publicEnabled === true ? { publicEnabled: true } : {}),
          })
          break
        case 'mcp-reserve':
          result = await ctx.runMutation(internal.mcpGrants.reserve, {
            tokenHash: body.tokenHash,
            scope: body.scope,
          })
          break
        case 'mcp-finish-ask':
          result = await ctx.runMutation(internal.mcpGrants.finishAsk, {
            tokenHash: body.tokenHash,
            leaseId: body.leaseId,
            ...(body.exchange ? { exchange: body.exchange } : {}),
          })
          break
        case 'mcp-record-slots':
          result = await ctx.runMutation(internal.mcpGrants.recordSlots, {
            tokenHash: body.tokenHash,
            slots: body.slots,
          })
          break
        case 'mcp-claim-booking':
          result = await ctx.runMutation(internal.mcpBookings.claim, {
            tokenHash: body.tokenHash,
            slotId: body.slotId,
            ...(body.eventTypeId === undefined
              ? {}
              : { eventTypeId: body.eventTypeId }),
          })
          break
        case 'mcp-finish-booking':
          result = await ctx.runMutation(internal.mcpBookings.finish, {
            bookingId: body.bookingId,
            result: body.result,
          })
          break
        case 'conversation-load':
          result = await ctx.runMutation(internal.conversations.load, {
            sessionHash: body.sessionHash,
          })
          break
        case 'conversation-restart':
          result = await ctx.runMutation(internal.conversations.restart, {
            sessionHash: body.sessionHash,
          })
          break
        case 'conversation-begin':
          result = await ctx.runMutation(internal.conversations.begin, {
            sessionHash: body.sessionHash,
            revision: body.revision,
            messages: body.messages,
          })
          break
        case 'conversation-finish':
          result = await ctx.runMutation(internal.conversations.finish, {
            sessionHash: body.sessionHash,
            revision: body.revision,
            ...(body.message ? { message: body.message } : {}),
          })
          break
        case 'booking-claim':
          result = await ctx.runMutation(internal.conversations.claimBooking, {
            sessionHash: body.sessionHash,
            offerId: body.offerId,
            eventTypeId: body.eventTypeId,
            start: body.start,
          })
          break
        case 'booking-finish':
          result = await ctx.runMutation(internal.conversations.finishBooking, {
            sessionHash: body.sessionHash,
            offerId: body.offerId,
            status: body.status,
          })
          break
        case 'rate':
          result = await ctx.runMutation(internal.inquiries.checkChatRate, {
            ipHash: body.ipHash,
          })
          break
        case 'prepare':
          result = await ctx.runMutation(internal.inquiries.prepare, {
            sessionHash: body.sessionHash,
            details: body.details,
            ...(body.contactFormId
              ? { contactFormId: body.contactFormId }
              : {}),
          })
          break
        case 'confirm':
          result = await ctx.runMutation(internal.inquiries.confirm, {
            sessionHash: body.sessionHash,
            draftId: body.draftId,
          })
          break
        default:
          return new Response('Unknown operation', { status: 400 })
      }
      return Response.json(result ?? { ok: true }, {
        headers: { 'Cache-Control': 'no-store' },
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      const limited = message.includes('Too many requests')
      const conversationError = [
        'CONVERSATION_CHANGED',
        'CONVERSATION_BUSY',
        'CONVERSATION_LIMIT',
        'INVALID_CONVERSATION',
        'ASSISTANT_PAUSED',
        'AI_DAILY_LIMIT',
        'MCP_GRANT_UNAVAILABLE',
        'MCP_USAGE_LIMIT',
        'MCP_CONNECTION_LIMIT',
        'MCP_BOOKING_LIMIT',
        'MCP_ASK_BUSY',
      ].find((code) => message.includes(code))
      return Response.json(
        {
          error:
            conversationError ??
            (limited
              ? 'Too many requests. Please try again later.'
              : 'The inquiry could not be processed. Please retry.'),
        },
        {
          status:
            limited ||
            [
              'AI_DAILY_LIMIT',
              'MCP_USAGE_LIMIT',
              'MCP_CONNECTION_LIMIT',
              'MCP_BOOKING_LIMIT',
            ].includes(conversationError ?? '')
              ? 429
              : 400,
        },
      )
    }
  }),
})
export default http

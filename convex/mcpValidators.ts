import { v } from 'convex/values'

export const mcpReadScope = v.union(v.literal('ask'), v.literal('availability'))
export const mcpScope = v.union(...mcpReadScope.members, v.literal('booking'))
export const mcpBookingState = v.union(
  v.literal('unknown'),
  v.literal('accepted'),
  v.literal('pending'),
)
export const mcpSlot = v.object({
  id: v.string(),
  start: v.string(),
  timeZone: v.string(),
  eventTypeId: v.number(),
})

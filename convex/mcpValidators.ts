import { v } from 'convex/values'

export const mcpScope = v.union(v.literal('ask'), v.literal('availability'))
export const mcpSlot = v.object({
  id: v.string(),
  start: v.string(),
  timeZone: v.string(),
  eventTypeId: v.number(),
})

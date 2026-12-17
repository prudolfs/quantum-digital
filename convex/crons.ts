import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()
crons.interval(
  'Remove old resolved MCP bookings',
  { hours: 24 },
  internal.mcpBookings.prune,
)
crons.interval(
  'Remove expired MCP pilot grants',
  { hours: 1 },
  internal.mcpGrants.prune,
)
crons.interval(
  'Remove inactive conversations',
  { hours: 1 },
  internal.conversations.prune,
)
crons.interval(
  'Remove expired intake drafts',
  { hours: 1 },
  internal.inquiries.prune,
)
crons.interval(
  'Import Workshop requests',
  { minutes: 5 },
  internal.workshopInbox.sync,
)
export default crons

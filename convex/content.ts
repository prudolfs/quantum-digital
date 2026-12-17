import { query } from './_generated/server'
import { requireOwner } from './owner'

// Older site bundles use a null response to load their repository content.
export const published = query({ args: {}, handler: () => null })

// Keep the previous admin loader working across the Convex-first rollout.
export const workspace = query({
  args: {},
  handler: async (ctx) => ({
    ownerEmail: (await requireOwner(ctx)).email,
    initialized: true,
    caseStudies: [],
    services: [],
    settings: null,
  }),
})

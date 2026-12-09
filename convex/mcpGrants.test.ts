// @vitest-environment edge-runtime
import { convexTest } from 'convex-test'
import { afterEach, expect, it, vi } from 'vitest'
import { internal } from './_generated/api'
import schema from './schema'

const modules = import.meta.glob('./**/*.ts')
const first = 'a'.repeat(64)
const second = 'b'.repeat(64)

afterEach(() => vi.useRealTimers())

it('keeps exchanges scoped to the active grant and revokes an in-flight reply', async () => {
  const t = convexTest(schema, modules)
  const { issue, reserve, finishAsk, authorize, revoke } = internal.mcpGrants
  const grantId = await t.mutation(issue, {
    tokenHash: first,
    scopes: ['ask'],
    minutes: 30,
  })
  await t.mutation(issue, { tokenHash: second, scopes: ['ask'], minutes: 30 })
  await expect(
    t.mutation(reserve, { tokenHash: first, scope: 'availability' }),
  ).rejects.toThrow('MCP_GRANT_UNAVAILABLE')
  const lease = await t.mutation(reserve, { tokenHash: first, scope: 'ask' })
  await expect(
    t.mutation(reserve, { tokenHash: first, scope: 'ask' }),
  ).rejects.toThrow('MCP_ASK_BUSY')
  const exchange = { question: 'Project A', answer: 'First answer' }
  await t.mutation(finishAsk, {
    tokenHash: first,
    leaseId: lease!.leaseId,
    exchange,
  })
  const followup = await t.mutation(reserve, { tokenHash: first, scope: 'ask' })
  expect(followup?.exchanges).toEqual([exchange])
  expect(
    (await t.mutation(reserve, { tokenHash: second, scope: 'ask' }))?.exchanges,
  ).toEqual([])
  await t.mutation(revoke, { grantId })
  expect(await t.query(authorize, { tokenHash: first })).toEqual({ scopes: [] })
  expect(
    await t.mutation(finishAsk, {
      tokenHash: first,
      leaseId: followup!.leaseId,
      exchange,
    }),
  ).toBe(false)
  expect((await t.run((ctx) => ctx.db.get(grantId)))?.exchanges).toEqual([])
})

it('bounds availability usage across grants and expires issued slot IDs with their grant', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  const t = convexTest(schema, modules)
  const { issue, reserve, recordSlots, authorize, prune } = internal.mcpGrants
  const grantId = await t.mutation(issue, {
    tokenHash: first,
    scopes: ['availability'],
    minutes: 5,
  })
  await t.mutation(issue, {
    tokenHash: second,
    scopes: ['availability'],
    minutes: 20,
  })
  const [issued] = await t.mutation(recordSlots, {
    tokenHash: first,
    slots: [
      {
        id: 'opaque-id',
        timeZone: 'Europe/Riga',
        eventTypeId: 123,
        start: '2026-12-11T12:00:00.000Z',
      },
    ],
  })
  expect(issued.expiresAt).toBe(Date.now() + 5 * 60_000)
  const day = Date.now()
  await t.run((ctx) =>
    ctx.db.insert('rateLimits', {
      key: 'mcp:availability:2026-12-10',
      count: 149,
      windowStart: day,
    }),
  )
  await t.mutation(reserve, { tokenHash: first, scope: 'availability' })
  await expect(
    t.mutation(reserve, { tokenHash: second, scope: 'availability' }),
  ).rejects.toThrow('MCP_USAGE_LIMIT')
  expect((await t.run((ctx) => ctx.db.get(grantId)))?.usage.availability).toBe(
    1,
  )
  vi.advanceTimersByTime(5 * 60_000)
  expect(await t.query(authorize, { tokenHash: first })).toEqual({ scopes: [] })
  await t.mutation(prune, {})
  expect(await t.run((ctx) => ctx.db.get(grantId))).toBeNull()
})

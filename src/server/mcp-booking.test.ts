// @vitest-environment edge-runtime
import { convexTest } from 'convex-test'
import { afterEach, expect, it, vi } from 'vitest'
import { env } from 'cloudflare:workers'
import { handleMcp } from './mcp'
import { handleMcpConnection } from './mcp-connection'
import {
  mcpConnectionLimits,
  type McpConnection,
} from '../../shared/mcp-connection'
import { hash } from './intake'
import { internal } from '../../convex/_generated/api'
import schema from '../../convex/schema'

const bridgeSecret = 'test-only-bridge-secret-over-32-characters'
const bridgeOrigin = 'https://convex.example'
const calOrigin = 'https://api.cal.com'
const modules = import.meta.glob('../../convex/**/*.ts')
const now = '2026-12-10T12:00:00.000Z'
const start = '2026-12-11T12:00:00.000Z'
const token = `qdmcp_${'a'.repeat(64)}`
const secondToken = `qdmcp_${'b'.repeat(64)}`
const identity = { name: 'Test Attendee', email: 'attendee@example.com' }

vi.mock('cloudflare:workers', () => ({
  env: {
    MCP_PILOT_ENABLED: 'true',
    MCP_BOOKING_ENABLED: 'true',
    CAL_API_KEY: 'test-key',
    CAL_EVENT_TYPE_ID: '123',
    INTAKE_BRIDGE_SECRET: 'test-only-bridge-secret-over-32-characters',
  },
}))
vi.mock('../env', () => ({
  publicEnv: { VITE_CONVEX_SITE_URL: 'https://convex.example' },
}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  env.MCP_PUBLIC_ENABLED = undefined
  env.MCP_BOOKING_ENABLED = 'true'
  env.CAL_API_KEY = 'test-key'
})

async function setup() {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(now))
  vi.stubEnv('INTAKE_BRIDGE_SECRET', bridgeSecret)
  const t = convexTest(schema, modules)
  const verifiedAttendee = await t.mutation(
    internal.mcpBookings.allowVerifiedAttendee,
    identity,
  )
  const grant = async (
    bearer: string,
    scopes: ('availability' | 'booking')[] = ['availability', 'booking'],
  ) =>
    t.mutation(internal.mcpGrants.issue, {
      tokenHash: await hash(bearer),
      scopes,
      minutes: 5,
      ...(scopes.includes('booking')
        ? { bookingAttendeeId: verifiedAttendee }
        : {}),
    })
  const grantId = await grant(token)
  const providerCreate =
    vi.fn<(booking: Record<string, unknown>) => Promise<Response>>()
  vi.stubGlobal(
    'fetch',
    async (input: string, init?: RequestInit): Promise<Response> => {
      const url = new URL(input)
      if (url.origin === bridgeOrigin && url.pathname === '/intake')
        return t.fetch('/intake', init)
      if (url.origin === calOrigin && url.pathname === '/v2/slots')
        return Response.json({
          status: 'success',
          data: { '2026-12-11': [{ start }] },
        })
      if (
        url.origin === calOrigin &&
        url.pathname === '/v2/bookings' &&
        init?.method === 'POST'
      )
        return providerCreate(JSON.parse(String(init.body)))
      throw new Error('Unexpected request in the booking test.')
    },
  )
  return { t, grant, grantId, providerCreate }
}

async function call(
  method: 'tools/list' | 'tools/call',
  params: Record<string, unknown>,
  bearer = token,
) {
  const response = await handleMcp(
    new Request('https://quantum.example/mcp', {
      method: 'POST',
      headers: {
        Accept: 'application/json, text/event-stream',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  )
  if (!response.ok) return { httpStatus: response.status }
  const text = await response.text()
  const data = text.split('\n').find((line) => line.startsWith('data: '))
  return JSON.parse(data ? data.slice(6) : text)
}

async function findSlot(bearer = token) {
  const response = await call(
    'tools/call',
    {
      name: 'find_call_times',
      arguments: {
        from: '2026-12-11',
        through: '2026-12-11',
        timeZone: 'Europe/Riga',
      },
    },
    bearer,
  )
  expect(response).toHaveProperty('result.structuredContent.slots.0.id')
  return response.result.structuredContent.slots[0].id as string
}

function book(slotId: string, bearer = token, extra = {}) {
  return call(
    'tools/call',
    { name: 'book_call', arguments: { slotId, ...extra } },
    bearer,
  )
}

it('allows only an active booking grant to book for its verified attendee', async () => {
  const { t, grant, grantId, providerCreate } = await setup()
  await expect(
    t.mutation(internal.mcpGrants.issue, {
      tokenHash: await hash(secondToken),
      scopes: ['availability', 'booking'],
      minutes: 5,
    }),
  ).rejects.toThrow('verified attendee')
  await grant(secondToken, ['availability'])
  const slot = await findSlot()
  expect(
    (await call('tools/list', {}, secondToken)).result.tools.map(
      ({ name }: { name: string }) => name,
    ),
  ).toEqual(['find_call_times'])
  expect(
    (await book(slot, token, { email: 'different@example.com' })).result
      .isError,
  ).toBe(true)
  env.MCP_BOOKING_ENABLED = 'false'
  expect(
    (await call('tools/list', {})).result.tools.map(
      ({ name }: { name: string }) => name,
    ),
  ).toEqual(['find_call_times'])
  env.MCP_BOOKING_ENABLED = 'true'
  await t.mutation(internal.mcpGrants.revoke, { grantId })
  expect(await book(slot)).toEqual({ httpStatus: 401 })
  expect(providerCreate).not.toHaveBeenCalled()
})

it('claims once for concurrent requests, stores the Cal.com UID, and restores the local-time receipt', async () => {
  const { t, grant, providerCreate } = await setup()
  await grant(secondToken)
  const slot = await findSlot()
  expect((await book(slot, secondToken)).result.structuredContent.status).toBe(
    'stale_slot',
  )

  let completeProvider!: (response: Response) => void
  const providerResponse = new Promise<Response>((resolve) => {
    completeProvider = resolve
  })
  providerCreate.mockReturnValue(providerResponse)
  const firstCall = book(slot)
  await vi.waitFor(() => expect(providerCreate).toHaveBeenCalledTimes(1))
  const duplicate = await book(slot)
  expect(duplicate.result.structuredContent.status).toBe('unknown')
  completeProvider(
    Response.json({
      status: 'success',
      data: { uid: 'cal-booking-123', status: 'accepted' },
    }),
  )
  const booked = (await firstCall).result.structuredContent
  expect(booked).toMatchObject({
    status: 'booked',
    localTime: expect.stringContaining('14:00'),
    timeZone: 'Europe/Riga',
    durationMinutes: 30,
    reference: duplicate.result.structuredContent.reference,
  })
  expect(providerCreate).toHaveBeenCalledExactlyOnceWith({
    eventTypeId: 123,
    start,
    attendee: { ...identity, timeZone: 'Europe/Riga' },
    metadata: { quantumDigitalMcpBooking: booked.reference },
  })
  env.CAL_API_KEY = undefined
  expect((await book(slot)).result.structuredContent).toEqual(booked)
  expect(
    await t.run((ctx) => ctx.db.query('mcpBookings').unique()),
  ).toMatchObject({
    uid: 'cal-booking-123',
    status: 'accepted',
  })
})

it('refreshes a definitively stale slot and keeps host approval distinct from a booked call', async () => {
  const { providerCreate } = await setup()
  const slot = await findSlot()
  providerCreate.mockResolvedValueOnce(
    Response.json(
      {
        status: 'error',
        error: {
          message:
            'User either already has booking at this time or is not available',
        },
      },
      { status: 400 },
    ),
  )
  expect((await book(slot)).result.structuredContent.status).toBe('stale_slot')
  expect((await book(slot)).result.structuredContent.status).toBe('stale_slot')
  expect(providerCreate).toHaveBeenCalledTimes(1)
  providerCreate.mockResolvedValueOnce(
    Response.json({
      status: 'success',
      data: { uid: 'approval-123', status: 'pending' },
    }),
  )
  const replacement = await findSlot()
  const pending = (await book(replacement)).result.structuredContent
  expect(pending.status).toBe('pending')
  expect(pending.message).toContain('awaiting host approval')
  expect((await book(replacement)).result.structuredContent).toEqual(pending)
  expect(providerCreate).toHaveBeenCalledTimes(2)
})

it('blocks repeat posts after an ambiguous timeout even across grants until an operator reconciles it', async () => {
  const { t, grant, providerCreate } = await setup()
  const slot = await findSlot()
  providerCreate.mockRejectedValueOnce(
    new Error('Timed out after Cal.com received the request'),
  )
  const unknown = (await book(slot)).result.structuredContent
  expect(unknown.status).toBe('unknown')
  expect((await book(slot)).result.structuredContent).toEqual(unknown)
  await expect(
    t.mutation(internal.mcpBookings.reconcile, {
      bookingId: unknown.reference,
      outcome: { status: 'not_created' },
    }),
  ).rejects.toThrow('not ready for reconciliation')

  vi.setSystemTime(new Date('2026-12-10T12:06:00.000Z'))
  await t.mutation(internal.mcpGrants.prune, {})
  await grant(secondToken)
  const replacement = await findSlot(secondToken)
  expect(
    (await book(replacement, secondToken)).result.structuredContent.status,
  ).toBe('already_scheduled')
  expect(providerCreate).toHaveBeenCalledTimes(1)

  expect(
    await t.query(internal.mcpBookings.review, {
      bookingId: unknown.reference,
    }),
  ).toMatchObject({ status: 'unknown', attendeeEmail: identity.email, start })
  await t.mutation(internal.mcpBookings.reconcile, {
    bookingId: unknown.reference,
    outcome: { status: 'not_created' },
  })
  providerCreate.mockResolvedValueOnce(
    Response.json({
      status: 'success',
      data: { uid: 'cal-after-reconcile', status: 'accepted' },
    }),
  )
  expect(
    (await book(replacement, secondToken)).result.structuredContent.status,
  ).toBe('booked')
  expect(providerCreate).toHaveBeenCalledTimes(2)
})

function connect(
  attendee?: typeof identity,
  ip = '192.0.2.1',
  origin = 'https://quantum.example',
) {
  return handleMcpConnection(
    new Request('https://quantum.example/api/mcp-connection', {
      method: 'POST',
      headers: { Origin: origin, 'CF-Connecting-IP': ip },
      body: JSON.stringify(attendee ? { attendee } : {}),
    }),
  )
}

async function connection(attendee?: typeof identity) {
  const response = await connect(attendee)
  expect(response.status).toBe(201)
  expect(response.headers.get('Cache-Control')).toBe('no-store')
  return (await response.json()) as McpConnection
}

it('issues scoped public connections and revokes them through the Worker without an allowlist entry', async () => {
  const { t, providerCreate } = await setup()
  expect((await connect()).status).toBe(404)
  env.MCP_PUBLIC_ENABLED = 'true'
  expect(
    (await connect(identity, undefined, 'https://other.example')).status,
  ).toBe(403)
  expect((await connect({ ...identity, email: 'invalid' })).status).toBe(400)
  env.MCP_BOOKING_ENABLED = 'false'
  expect((await connect(identity)).status).toBe(403)
  const issuedAt = Date.parse(now) + 1_000
  vi.setSystemTime(issuedAt)
  const readOnly = await connection()
  expect(readOnly.expiresAt).toBe(issuedAt + mcpConnectionLimits.lifetime)
  env.MCP_BOOKING_ENABLED = 'true'
  const { token: publicToken } = await connection({
    ...identity,
    email: 'New-Attendee@example.com',
  })
  const list = (bearer: string) => call('tools/list', {}, bearer)
  expect(
    (await list(readOnly.token)).result.tools.map(
      (tool: { name: string }) => tool.name,
    ),
  ).toEqual(['ask_quantum', 'find_call_times'])
  expect(
    (await list(publicToken)).result.tools.map(
      (tool: { name: string }) => tool.name,
    ),
  ).toEqual(['ask_quantum', 'find_call_times', 'book_call'])
  env.MCP_PUBLIC_ENABLED = 'false'
  expect(await list(publicToken)).toEqual({ httpStatus: 401 })
  env.MCP_PUBLIC_ENABLED = 'true'

  providerCreate.mockResolvedValueOnce(
    Response.json({
      status: 'success',
      data: { uid: 'public-cal-uid', status: 'accepted' },
    }),
  )
  const slot = await findSlot(publicToken)
  const booked = (await book(slot, publicToken)).result.structuredContent
  expect(booked.status).toBe('booked')
  expect(providerCreate).toHaveBeenCalledWith(
    expect.objectContaining({
      attendee: {
        name: identity.name,
        email: 'new-attendee@example.com',
        timeZone: 'Europe/Riga',
      },
    }),
  )
  const duplicate = await connection({
    ...identity,
    email: 'NEW-ATTENDEE@example.com',
  })
  const newSlot = await findSlot(duplicate.token)
  expect(
    (await book(newSlot, duplicate.token)).result.structuredContent.status,
  ).toBe('unavailable')
  expect((await book(slot, publicToken)).result.structuredContent).toEqual(
    booked,
  )
  expect(providerCreate).toHaveBeenCalledTimes(1)
  expect(
    await t.query(internal.mcpBookings.review, { bookingId: booked.reference }),
  ).toMatchObject({
    attendeeEmail: 'new-attendee@example.com',
    uid: 'public-cal-uid',
  })

  const revoked = await handleMcpConnection(
    new Request('https://quantum.example/api/mcp-connection', {
      method: 'DELETE',
      headers: {
        Origin: 'https://quantum.example',
        Authorization: `Bearer ${publicToken}`,
      },
    }),
  )
  expect(revoked.status).toBe(204)
  expect(await list(publicToken)).toEqual({ httpStatus: 401 })
  vi.setSystemTime(readOnly.expiresAt)
  expect(await list(readOnly.token)).toEqual({ httpStatus: 401 })
  expect(
    await t.run((ctx) => ctx.db.query('mcpBookingAttendees').collect()),
  ).toHaveLength(1)
})

it('limits public issuance per IP and across clients', async () => {
  const { t } = await setup()
  env.MCP_PUBLIC_ENABLED = 'true'
  for (let i = 0; i < mcpConnectionLimits.issueByIp; i++) await connection()
  const limited = await connect()
  expect(limited.status).toBe(429)
  expect(limited.headers.get('Retry-After')).toBe('3600')

  await t.run(async ({ db }) => {
    const limit = await db
      .query('rateLimits')
      .withIndex('by_key', (index) => index.eq('key', 'mcp:connect:total'))
      .unique()
    await db.patch(limit!._id, { count: mcpConnectionLimits.issueTotal })
  })
  expect((await connect(undefined, '192.0.2.2')).status).toBe(429)
  vi.setSystemTime(Date.parse(now) + mcpConnectionLimits.lifetime + 1_000)
  expect((await connect()).status).toBe(201)
})

it('limits new Cal.com attempts across tokens while allowing saved receipts after the global limit', async () => {
  const { t, providerCreate } = await setup()
  env.MCP_PUBLIC_ENABLED = 'true'
  const first = await connection(identity)
  const second = await connection({
    ...identity,
    email: identity.email.toUpperCase(),
  })
  providerCreate.mockImplementation(
    async () => new Response(null, { status: 409 }),
  )
  for (let i = 0; i < mcpConnectionLimits.bookingByEmail; i++) {
    const bearer = i === 0 ? first.token : second.token
    expect(
      (await book(await findSlot(bearer), bearer)).result.structuredContent
        .status,
    ).toBe('stale_slot')
  }
  expect(
    (await book(await findSlot(second.token), second.token)).result.content[0]
      .text,
  ).toContain('booking attempt limit')
  expect(providerCreate).toHaveBeenCalledTimes(
    mcpConnectionLimits.bookingByEmail,
  )

  const third = await connection({ ...identity, email: 'other@example.com' })
  providerCreate.mockResolvedValueOnce(
    Response.json({
      status: 'success',
      data: { uid: 'last-allowed', status: 'accepted' },
    }),
  )
  await t.run(async ({ db }) => {
    const limit = await db
      .query('rateLimits')
      .withIndex('by_key', (index) => index.eq('key', 'mcp:book:total'))
      .unique()
    await db.patch(limit!._id, { count: mcpConnectionLimits.bookingTotal - 1 })
  })
  const slot = await findSlot(third.token)
  const booked = (await book(slot, third.token)).result.structuredContent
  expect(booked.status).toBe('booked')
  const fourth = await connection({ ...identity, email: 'another@example.com' })
  expect(
    (await book(await findSlot(fourth.token), fourth.token)).result.content[0]
      .text,
  ).toContain('booking attempt limit')
  expect((await book(slot, third.token)).result.structuredContent).toEqual(
    booked,
  )
  expect(providerCreate).toHaveBeenCalledTimes(
    mcpConnectionLimits.bookingByEmail + 1,
  )
})

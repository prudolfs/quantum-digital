// @vitest-environment edge-runtime
import { convexTest } from 'convex-test'
import { afterEach, expect, it, vi } from 'vitest'
import { env } from 'cloudflare:workers'
import { handleMcp } from './mcp'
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

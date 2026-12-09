import { afterEach, expect, it, vi } from 'vitest'
import { env } from 'cloudflare:workers'
import { generateText } from 'ai'
import { defaultContent } from '../../shared/content-defaults'
import { intakeRequest } from './intake'
import { handleMcp } from './mcp'

vi.mock('cloudflare:workers', () => ({
  env: {
    MCP_PILOT_ENABLED: 'true',
    CAL_API_KEY: 'test-key',
    CAL_EVENT_TYPE_ID: '123',
    AI_GATEWAY_API_KEY: 'test-key',
    AI_MODEL: 'google/gemini-2.5-flash',
  },
}))
vi.mock('./intake', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./intake')>()),
  intakeAvailable: () => true,
  intakeRequest: vi.fn(),
}))
vi.mock('./content', () => ({
  fetchPublishedContent: async () => defaultContent,
}))
vi.mock('ai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('ai')>()),
  generateText: vi.fn().mockResolvedValue({ text: 'I can help with that.' }),
}))

const token = `qdmcp_${'a'.repeat(64)}`

function request(
  method: string,
  params = {},
  headers: Record<string, string> = {},
) {
  return new Request('https://quantum.example/mcp', {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...headers,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
}

async function rpc(response: Response) {
  const body = await response.text()
  if (response.headers.get('Content-Type')?.startsWith('text/event-stream')) {
    const data = body.split('\n').find((line) => line.startsWith('data: '))
    return JSON.parse(data!.slice(6))
  }
  return JSON.parse(body)
}

afterEach(() => {
  vi.mocked(intakeRequest).mockReset()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  env.MCP_PILOT_ENABLED = 'true'
})

it('answers a scoped question using published context and finishes the grant lease', async () => {
  vi.mocked(intakeRequest)
    .mockResolvedValueOnce({ scopes: ['ask'] })
    .mockResolvedValueOnce({
      leaseId: 'private-lease',
      exchanges: [{ question: 'Previous question', answer: 'Previous answer' }],
    })
    .mockResolvedValueOnce(true)
  const result = await rpc(
    await handleMcp(
      request('tools/call', {
        name: 'ask_quantum',
        arguments: { question: 'What could we build first?' },
      }),
    ),
  )
  expect(result.result.content).toEqual([
    { type: 'text', text: 'I can help with that.' },
  ])
  expect(generateText).toHaveBeenCalledWith(
    expect.objectContaining({
      system: expect.stringContaining(defaultContent.settings.heroDescription),
      messages: [
        { role: 'user', content: 'Previous question' },
        { role: 'assistant', content: 'Previous answer' },
        { role: 'user', content: 'What could we build first?' },
      ],
      maxOutputTokens: 550,
    }),
  )
  expect(intakeRequest).toHaveBeenLastCalledWith({
    operation: 'mcp-finish-ask',
    tokenHash: expect.any(String),
    leaseId: 'private-lease',
    exchange: {
      question: 'What could we build first?',
      answer: 'I can help with that.',
    },
  })
})

it('guards discovery and lists only grant-scoped tools over Streamable HTTP', async () => {
  env.MCP_PILOT_ENABLED = 'false'
  expect((await handleMcp(request('tools/list'))).status).toBe(404)
  env.MCP_PILOT_ENABLED = 'true'
  expect(
    (await handleMcp(request('tools/list', {}, { Authorization: '' }))).status,
  ).toBe(401)
  expect(
    (
      await handleMcp(
        request('tools/list', {}, { Origin: 'https://other.example' }),
      )
    ).status,
  ).toBe(403)
  expect(intakeRequest).not.toHaveBeenCalled()
  vi.mocked(intakeRequest)
    .mockResolvedValueOnce({ scopes: [] })
    .mockResolvedValueOnce({ scopes: ['availability'] })
  expect((await handleMcp(request('tools/list'))).status).toBe(401)
  const response = await handleMcp(request('tools/list'))
  expect(response.status).toBe(200)
  expect(response.headers.get('Cache-Control')).toBe('no-store')
  expect(
    (await rpc(response)).result.tools.map(
      ({ name }: { name: string }) => name,
    ),
  ).toEqual(['find_call_times'])
  expect(intakeRequest).toHaveBeenLastCalledWith({
    operation: 'mcp-authorize',
    tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
  })
})

it('returns short-lived UTC slot IDs across calendar dates and separates later alternatives', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-10T22:30:00Z'))
  const starts = ['2026-12-11T22:45:00.000Z', '2026-12-12T22:45:00.000Z']
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        status: 'success',
        data: {
          '2026-12-11': [{ start: starts[0] }],
          '2026-12-12': [{ start: starts[1] }],
        },
      }),
    ),
  )
  vi.mocked(intakeRequest).mockImplementation(async ({ operation, slots }) => {
    switch (operation) {
      case 'mcp-authorize':
        return { scopes: ['availability'] }
      case 'mcp-reserve':
        return null
      case 'mcp-record-slots':
        return (slots as { id: string }[]).map((slot) => ({
          ...slot,
          expiresAt: Date.now() + 600_000,
        }))
      default:
        throw new Error('Unexpected bridge request')
    }
  })
  const lookup = (from: string, through: string) =>
    handleMcp(
      request('tools/call', {
        name: 'find_call_times',
        arguments: { from, through, timeZone: 'Europe/Riga' },
      }),
    ).then(rpc)
  expect(
    (await lookup('2026-12-12', '2026-12-13')).result.structuredContent,
  ).toMatchObject({
    slots: starts.map((start) => ({
      id: expect.any(String),
      start,
      timeZone: 'Europe/Riga',
      expiresAt: Date.now() + 600_000,
    })),
    alternatives: [],
  })
  expect(
    (await lookup('2026-12-11', '2026-12-11')).result.structuredContent,
  ).toMatchObject({
    slots: [],
    alternatives: starts.map((start) => ({ start })),
  })
})

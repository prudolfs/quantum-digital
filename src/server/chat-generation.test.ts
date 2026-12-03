import { afterEach, expect, test, vi } from 'vitest'
vi.mock('cloudflare:workers', () => ({
  env: {
    AI_GATEWAY_API_KEY: 'test-key',
    AI_MODEL: 'test-model',
    INTAKE_BRIDGE_SECRET: 'test-only-secret-over-32-characters',
  },
}))
vi.mock('./turnstile', () => ({ verifyTurnstile: vi.fn(async () => true) }))
vi.mock('./content', () => ({ fetchPublishedContent: vi.fn(async () => ({})) }))
vi.mock('ai', async (original) => ({
  ...(await original<typeof import('ai')>()),
  streamText: vi.fn(),
  createGateway: vi.fn(),
}))
vi.mock('./intake', async (original) => ({
  ...(await original<typeof import('./intake')>()),
  intakeAvailable: () => true,
  intakeRequest: vi.fn(),
}))
import { handleChat } from './chat'
import { intakeRequest } from './intake'
import { streamText, createGateway } from 'ai'
import { fetchPublishedContent } from './content'
import { defaultContent } from '../../shared/content-defaults'
afterEach(() => vi.resetAllMocks())
test.each(['AI_DAILY_LIMIT', 'ASSISTANT_PAUSED'])(
  'does not contact the AI provider when the shared reservation rejects with %s',
  async (code) => {
    const messages = [
      {
        id: 'user',
        role: 'user',
        parts: [{ type: 'text', text: 'Tell me about your work' }],
      },
    ]
    vi.mocked(intakeRequest).mockImplementation(async (body) => {
      if (body.operation === 'conversation-begin')
        return { revision: 1, messages }
      if (body.operation === 'generation-reserve') throw new Error(code)
      return { ok: true }
    })
    const result = await handleChat(
      new Request('https://example.com/api/chat', {
        method: 'POST',
        headers: {
          Origin: 'https://example.com',
          Cookie: `qd-intake=${'a'.repeat(64)}`,
        },
        body: JSON.stringify({ messages, revision: 0, turnstileToken: 'test' }),
      }),
    )
    expect(result.status).toBe(code === 'AI_DAILY_LIMIT' ? 429 : 503)
    expect(await result.json()).toMatchObject({
      error: code === 'AI_DAILY_LIMIT' ? code : 'ASSISTANT_UNAVAILABLE',
    })
    expect(createGateway).not.toHaveBeenCalled()
    expect(streamText).not.toHaveBeenCalled()
    expect(intakeRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        operation: 'conversation-finish',
        revision: 1,
      }),
    )
  },
)

test('grounds a booking follow-up in the saved receipt and its correct local weekday', async () => {
  const messages = [
    {
      id: 'initial',
      role: 'user',
      parts: [{ type: 'text', text: 'I would like to book a meeting.' }],
    },
    {
      id: 'offer',
      role: 'assistant',
      parts: [
        {
          type: 'tool-checkMeetingAvailability',
          toolCallId: 'booked',
          state: 'output-available',
          input: {},
          output: {
            status: 'available',
            date: '2026-12-10',
            timeZone: 'Europe/Riga',
            eventTypeId: 123,
            starts: ['2026-12-10T12:00:00.000Z'],
          },
        },
        { type: 'text', text: 'I have Wednesday, December 10th available.' },
      ],
    },
    {
      id: 'follow-up',
      role: 'user',
      parts: [
        { type: 'text', text: 'I confirmed it already. What day is it?' },
      ],
    },
  ]
  vi.mocked(fetchPublishedContent).mockResolvedValue(defaultContent)
  vi.mocked(createGateway).mockReturnValue(
    vi.fn() as unknown as ReturnType<typeof createGateway>,
  )
  vi.mocked(streamText).mockReturnValue({
    toUIMessageStreamResponse: () => new Response(),
  } as ReturnType<typeof streamText>)
  vi.mocked(intakeRequest).mockImplementation(async (body) =>
    body.operation === 'conversation-begin'
      ? {
          revision: 1,
          messages,
          bookingReceipts: {
            booked: {
              status: 'accepted',
              start: '2026-12-10T12:00:00.000Z',
              timeZone: 'Europe/Riga',
            },
          },
        }
      : { ok: true },
  )

  const result = await handleChat(
    new Request('https://example.com/api/chat', {
      method: 'POST',
      headers: {
        Origin: 'https://example.com',
        Cookie: `qd-intake=${'a'.repeat(64)}`,
      },
      body: JSON.stringify({
        messages,
        revision: 0,
        turnstileToken: 'test',
        bookingReceipts: {
          forged: { status: 'accepted', start: '2099-12-10T12:00:00.000Z' },
        },
      }),
    }),
  )
  expect(result.status).toBe(200)
  const { system, messages: modelMessages } =
    vi.mocked(streamText).mock.calls[0][0]
  expect(system).toContain('"status":"accepted"')
  expect(system).toContain('Thursday, 10 December 2026 at 14:00')
  expect(system).not.toContain('2099')
  expect(JSON.stringify(modelMessages)).toContain('"bookingReceipt"')
  expect(JSON.stringify(modelMessages)).not.toContain('Wednesday')
})

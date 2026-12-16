import {
  conversationKey,
  workshopChatMode,
  workshopCopy,
  workshopPaths,
} from '../../shared/workshop'
import { env, waitUntil } from 'cloudflare:workers'
import {
  convertToModelMessages,
  createGateway,
  hasToolCall,
  streamText,
  stepCountIs,
  validateUIMessages,
  type UIMessage,
  type ToolSet,
  consumeStream,
} from 'ai'
import { fetchPublishedContent } from './content'
import {
  chatInstructions,
  chatContext,
  bookingReceiptInstructions,
  bookingHistoryForModel,
  conversationError,
  createChatTools,
  meetingInstructions,
} from './chat-policy'
import { timeZoneSchema, type BookingReceipt } from '../../shared/booking'
import { calBookingConfig, checkMeetingAvailability } from './cal-booking'
import { chatLimits, type preparedInquirySchema } from '../../shared/chat'
import type { z } from 'zod'
import { verifyTurnstile } from './turnstile'
import { runSecurityOperation } from './security'
import {
  assertSameOrigin,
  getSession,
  hash,
  intakeAvailable,
  intakeRequest,
  readJson,
} from './intake'

const failure = (code: string, status: number, revision?: number) =>
  Response.json(
    { error: code },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
        ...(revision === undefined
          ? {}
          : { 'X-QD-Revision': String(revision) }),
      },
    },
  )

export async function handleChat(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    return new Response('Forbidden', { status: 403 })
  }
  if (!intakeAvailable() || env.AI_CHAT_ENABLED === 'false')
    return failure('ASSISTANT_UNAVAILABLE', 503)
  const session = getSession(request)
  if (!session) return failure('SESSION_EXPIRED', 401)
  const workshop = workshopChatMode(request)
  const sessionHash = await hash(conversationKey(session, workshop))
  const bookingConfig = workshop ? null : calBookingConfig()
  const durations =
    bookingConfig?.events.map((event) => event.durationMinutes) ?? []
  let timeZone = 'Europe/Riga'
  const tools = createChatTools({
    loadContent: fetchPublishedContent,
    prepareInquiry: (details) =>
      intakeRequest<z.infer<typeof preparedInquirySchema>>({
        operation: 'prepare',
        sessionHash,
        details,
      }),
    checkAvailability: bookingConfig
      ? async (preference) => {
          const durationMinutes =
            preference.durationMinutes ??
            (durations.includes(30) ? 30 : durations[0])
          const event = bookingConfig.events.find(
            (entry) => entry.durationMinutes === durationMinutes,
          )
          return event
            ? checkMeetingAvailability(
                { apiKey: bookingConfig.apiKey, ...event },
                timeZone,
                preference,
              )
            : { status: 'unsupported_duration' }
        }
      : undefined,
  })
  const workshopTools = {
    getCaseStudy: tools.getCaseStudy,
    flagOffTopicRequest: tools.flagOffTopicRequest,
  }
  const enabledTools: ToolSet = workshop ? workshopTools : tools
  let messages
  let requestedService: unknown
  let revision = 0
  let generationRevision: number | undefined
  try {
    const body = await readJson(request)
    if (
      !body ||
      typeof body !== 'object' ||
      !('messages' in body) ||
      !Array.isArray(body.messages)
    )
      return failure('INVALID_CONVERSATION', 400)
    if (body.messages.length > chatLimits.messages)
      return failure('CONVERSATION_LIMIT', 413)
    requestedService =
      'serviceContext' in body ? body.serviceContext : undefined
    if ('timeZone' in body) {
      const parsed = timeZoneSchema.safeParse(body.timeZone)
      if (parsed.success) timeZone = parsed.data
    }
    messages = await validateUIMessages({
      messages: body.messages,
      tools: enabledTools,
    })
    const invalid = conversationError(messages)
    if (invalid)
      return failure(invalid, invalid === 'CONVERSATION_LIMIT' ? 413 : 400)
    if (
      !('revision' in body) ||
      !Number.isSafeInteger(body.revision) ||
      Number(body.revision) < 0
    )
      return failure('CONVERSATION_CHANGED', 409)
    revision = Number(body.revision)
    if (
      !(await verifyTurnstile(
        request,
        'turnstileToken' in body ? body.turnstileToken : undefined,
      ))
    )
      return failure('VERIFICATION_FAILED', 403)
  } catch (error) {
    return failure(
      error instanceof Error && error.message === 'Request too large'
        ? 'CONVERSATION_LIMIT'
        : 'INVALID_CONVERSATION',
      error instanceof Error && error.message === 'Request too large'
        ? 413
        : 400,
    )
  }
  try {
    const content = await fetchPublishedContent()
    const saved = await intakeRequest<{
      revision: number
      messages: UIMessage[]
      bookingReceipts?: Record<string, BookingReceipt>
    }>({
      operation: 'conversation-begin',
      sessionHash,
      revision,
      messages: JSON.stringify(messages),
    })
    revision = saved.revision
    generationRevision = revision
    messages = saved.messages
    await runSecurityOperation(request, { operation: 'generation-reserve' })
    const gateway = createGateway({ apiKey: env.AI_GATEWAY_API_KEY })
    const bookingReceipts = saved.bookingReceipts ?? {}
    const result = streamText({
      model: gateway(env.AI_MODEL!),
      system: [
        chatInstructions,
        workshop
          ? `You are in the paid workshop chat. Reply in ${workshop === 'lv' ? 'Latvian' : 'English'}. Use this published workshop information: ${JSON.stringify(workshopCopy[workshop])}. The base price is €149 per business including one colleague. Refer the visitor to the page for their regional price. Answer questions about Rudolfs’s published background when relevant. Help choose one workshop goal. Send buyers to the workshop page [${workshopCopy[workshop].title}](${workshopPaths[workshop]}) to pay before scheduling. For build-for-me requests link to [services](/#services). Do not offer free consultation times, take payment, request contact details, or claim to book a workshop inside chat.`
          : meetingInstructions(durations, timeZone),
        `Published context: ${JSON.stringify(chatContext(content, requestedService))}`,
        bookingReceiptInstructions(Object.values(bookingReceipts)),
      ].join('\n'),
      messages: await convertToModelMessages(
        bookingHistoryForModel(messages, bookingReceipts),
        {
          tools: enabledTools,
          ignoreIncompleteToolCalls: true,
        },
      ),
      tools: enabledTools,
      activeTools:
        workshop || bookingConfig
          ? undefined
          : (Object.keys(tools) as (keyof typeof tools)[]).filter(
              (name) => name !== 'checkMeetingAvailability',
            ),
      stopWhen: [stepCountIs(4), hasToolCall('checkMeetingAvailability')],
      maxOutputTokens: 1000,
      maxRetries: 1,
      providerOptions:
        env.AI_MODEL === 'google/gemini-2.5-flash'
          ? { google: { thinkingConfig: { thinkingBudget: 0 } } }
          : undefined,
      abortSignal: AbortSignal.any([
        request.signal,
        AbortSignal.timeout(45_000),
      ]),
      onError: () =>
        console.error('Chat generation failed.', { model: env.AI_MODEL }),
    })
    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      generateMessageId: () => crypto.randomUUID(),
      headers: {
        'X-QD-Revision': String(revision),
        'Cache-Control': 'no-store',
      },
      onFinish: async ({ responseMessage }) => {
        await intakeRequest({
          operation: 'conversation-finish',
          sessionHash,
          revision,
          message: JSON.stringify(responseMessage),
        })
      },
      consumeSseStream: ({ stream }) =>
        waitUntil(
          consumeStream({ stream }).catch(() => {
            console.error('Chat persistence stream failed.')
          }),
        ),
      onError: () =>
        'The assistant couldn’t finish its response. Please retry.',
    })
  } catch (error) {
    if (generationRevision !== undefined) {
      try {
        await intakeRequest({
          operation: 'conversation-finish',
          sessionHash,
          revision: generationRevision,
        })
      } catch {
        console.error('Chat generation lease could not be released.')
      }
    }
    const code = error instanceof Error ? error.message : ''
    if (code === 'AI_DAILY_LIMIT')
      return failure('AI_DAILY_LIMIT', 429, generationRevision)
    if (
      [
        'CONVERSATION_CHANGED',
        'CONVERSATION_BUSY',
        'CONVERSATION_LIMIT',
      ].includes(code)
    )
      return failure(code, code === 'CONVERSATION_LIMIT' ? 413 : 409)
    const limited =
      error instanceof Error && error.message.includes('Too many requests')
    console.error('Chat request failed.', {
      category: limited ? 'rate-limit' : 'unavailable',
    })
    return failure(
      limited ? 'RATE_LIMIT' : 'ASSISTANT_UNAVAILABLE',
      limited ? 429 : 503,
      generationRevision,
    )
  }
}

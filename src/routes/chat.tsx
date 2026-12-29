import { learnReferences } from '@/lib/learn-references'
import {
  legacyWorkshopSlug,
  workshopCopy,
  workshopPaths,
  workshopSlug,
  type WorkshopLocale,
} from '../../shared/workshop'
import { MobileMenu } from '@/components/mobile-menu'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  serviceChatContext,
  servicePageRoute,
} from '../../shared/service-pages'
import { BrandLink } from '@/components/brand-link'
import {
  ChatComposerSkeleton,
  ChatContentSkeleton,
  ChatResponseSkeleton,
  ChatRouteSkeleton,
} from '@/components/chat-skeleton'
import { ChatReveal } from '@/components/chat-reveal'
import { publicWorkRecord } from '../../shared/work-disclosure'
import { createFileRoute, Link, redirect } from '@tanstack/react-router'
import {
  ArrowUp,
  CalendarDays,
  MessageSquare,
  RotateCcw,
  Square,
} from 'lucide-react'
import { useChat } from '@ai-sdk/react'
import { isToolUIPart, type UIMessage } from 'ai'
import { motion, useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { Button } from '@/components/ui/button'
import {
  InquiryReview,
  preparedInquirySchema,
} from '@/components/inquiry-review'
import { pageHead } from '@/lib/seo'
import { WorkshopCheckoutForm } from '@/components/workshop-checkout-form'
import { loadWorkshopCheckout } from '@/lib/workshop-loader'
import { loadPublishedContent } from '@/server/content'
import { ChatText, ChatReference } from '@/components/chat-references'
import {
  chatLimits,
  starterPrompts,
  offTopicWarningSchema,
  chatErrorNotice,
  contactFormSchema,
} from '../../shared/chat'
import { profileLinks } from '@/content/site'
import { publicEnv } from '@/env'
import { captureAnalytics, captureAnalyticsOnce } from '@/lib/analytics'
import { ChatTurnstile } from '@/components/chat-turnstile'
import { loadMcpPilot } from '@/server/mcp-config'
import { registerChatTools } from '@/lib/web-mcp'
import { portfolioLinks } from '@/content/professional-background'
import { ActionIcon } from '@/components/action-icon'
import { createConversationTransport } from '@/lib/chat-transport'
import {
  ChatContactForm,
  type ContactDraft,
} from '@/components/chat-contact-form'
import { ChatBooking } from '@/components/chat-booking'
import {
  bookingOfferSchema,
  latestBookingOffer,
  type BookingReceipt,
} from '../../shared/booking'

export function validateChatSearch(search: Record<string, unknown>): {
  service?: string
} {
  return typeof search.service === 'string' && search.service.length <= 80
    ? { service: search.service }
    : {}
}

export async function loadChatPage(workshop = false) {
  const [content, pilot, checkout] = await Promise.all([
    loadPublishedContent(),
    loadMcpPilot(),
    workshop ? loadWorkshopCheckout() : null,
  ])
  return {
    ...content,
    checkout,
    mcpEnabled: pilot.enabled,
    webMcpEnabled: pilot.webEnabled,
  }
}

export function redirectLegacyWorkshopChat(
  to: '/chat' | '/lv/chat',
  service?: string,
) {
  if (service === legacyWorkshopSlug) {
    throw redirect({ to, search: { service: workshopSlug }, replace: true })
  }
}

export const Route = createFileRoute('/chat')({
  beforeLoad: ({ search }) =>
    redirectLegacyWorkshopChat('/chat', search.service),
  validateSearch: validateChatSearch,
  pendingComponent: ChatRouteSkeleton,
  pendingMs: 0,
  pendingMinMs: 0,
  loaderDeps: ({ search }) => ({ workshop: search.service === workshopSlug }),
  loader: ({ deps }) => loadChatPage(deps.workshop),
  head: () =>
    pageHead(
      'Let’s talk | Quantum Digital',
      'Tell Quantum Digital about your project through chat. Review and confirm an inquiry for Rudolfs to follow up by email.',
      '/chat',
    ),
  component: function EnglishChat() {
    const { service } = Route.useSearch()
    return (
      <ChatScreen
        key={service === workshopSlug ? workshopSlug : 'general'}
        content={Route.useLoaderData()}
        requestedService={service}
        locale="en"
      />
    )
  },
})

export function ChatScreen({
  content,
  requestedService,
  locale,
}: {
  content: Awaited<ReturnType<typeof loadChatPage>>
  requestedService?: string
  locale: WorkshopLocale
}) {
  const reducedMotion = useReducedMotion()
  const {
    caseStudies,
    checkout,
    services,
    mcpEnabled,
    webMcpEnabled,
    settings: { contactEmail },
  } = content
  const workshop = requestedService === workshopSlug
  const lv = workshop && locale === 'lv'
  const copy = workshopCopy[locale]
  const chatSessionUrl = workshop
    ? `/api/chat-session?workshop=${locale}`
    : '/api/chat-session'
  useEffect(() => {
    if (webMcpEnabled && !workshop) return registerChatTools()
  }, [webMcpEnabled, workshop])
  const serviceContext = serviceChatContext(services, requestedService)
  const [availability, setAvailability] = useState<
    'loading' | 'ready' | 'unavailable'
  >('loading')
  const [input, setInput] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [verificationRequired, setVerificationRequired] = useState(false)
  const [bookingAvailable, setBookingAvailable] = useState(false)
  const [verificationAttempt, setVerificationAttempt] = useState(0)
  const [receipts, setReceipts] = useState<Record<string, 'saved' | 'expired'>>(
    {},
  )
  const [contactDrafts, setContactDrafts] = useState<
    Record<string, ContactDraft>
  >({})
  const [bookingReceipts, setBookingReceipts] = useState<
    Record<string, BookingReceipt>
  >({})
  const [sessionVersion, setSessionVersion] = useState(0)
  const [restoringResponse, setRestoringResponse] = useState(false)
  const seenScopeTools = useRef(new Set<string>())
  const [restoredMessageIds, setRestoredMessageIds] = useState<
    ReadonlySet<string>
  >(() => new Set())
  const [restartError, setRestartError] = useState('')
  const textarea = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [connection] = useState(() =>
    createConversationTransport(
      () => {
        setVerificationToken('')
        setVerificationAttempt((value) => value + 1)
      },
      workshop ? locale : undefined,
    ),
  )
  const onVerificationToken = useCallback(
    (value: string) => {
      connection.setToken(value)
      setVerificationToken(value)
    },
    [connection],
  )
  useEffect(() => {
    connection.setServiceContext(serviceContext?.slug)
  }, [connection, serviceContext?.slug])
  const consumeToken = connection.consumeToken
  const [reconnecting, setReconnecting] = useState(false)
  const [responseNotice, setResponseNotice] = useState<{
    id: string
    text: string
  } | null>(null)
  const seenInquiryTools = useRef(new Set<string>())
  const inquiryRequested = useRef(false)
  const followLatest = useRef(true)
  const latest = useRef<HTMLDivElement>(null)
  const {
    messages,
    sendMessage,
    status,
    error,
    regenerate,
    stop,
    setMessages,
    clearError,
  } = useChat({
    transport: connection.transport,
    onFinish: ({ message, isAbort, finishReason }) => {
      if (isAbort)
        setResponseNotice({
          id: message.id,
          text: 'Response stopped. Continue the conversation or retry this response.',
        })
      else if (finishReason === 'length')
        setResponseNotice({
          id: message.id,
          text: 'The response reached its length limit. Ask the assistant to continue.',
        })
    },
  })
  useEffect(() => {
    for (const message of messages) {
      for (const part of message.parts) {
        if (isToolUIPart(part) && part.type === 'tool-flagOffTopicRequest') {
          if (
            part.state === 'output-available' &&
            !seenScopeTools.current.has(part.toolCallId) &&
            offTopicWarningSchema.safeParse(part.output).success
          ) {
            seenScopeTools.current.add(part.toolCallId)
            captureAnalyticsOnce('chat_off_topic_attempt', message.id)
          }
          continue
        }
        if (
          !isToolUIPart(part) ||
          part.state !== 'output-available' ||
          seenInquiryTools.current.has(part.toolCallId)
        )
          continue
        const form =
          part.type === 'tool-requestContactDetails' &&
          contactFormSchema.safeParse(part.output).success
        const draft =
          part.type === 'tool-prepareInquiry'
            ? preparedInquirySchema.safeParse(part.output)
            : undefined
        if (!form && !draft?.success) continue
        seenInquiryTools.current.add(part.toolCallId)
        const source = form ? 'contact_form' : 'conversation'
        if (!inquiryRequested.current) {
          inquiryRequested.current = true
          captureAnalytics('inquiry_requested', source)
        }
        if (draft?.success)
          captureAnalyticsOnce('inquiry_reviewed', draft.data.draftId, source)
      }
    }
  }, [messages])
  const busy = status === 'submitted' || status === 'streaming'
  const verified = !verificationRequired || Boolean(verificationToken)
  const conversationSize = JSON.stringify(messages).length
  const atLimit =
    messages.length >= chatLimits.messages ||
    conversationSize >= chatLimits.conversationCharacters
  const failure = error ? chatErrorNotice(error.message) : null
  const bookingOfferId = latestBookingOffer(messages)?.toolCallId
  const activeDraft = messages
    .flatMap((message) =>
      message.parts.filter(
        (part) =>
          isToolUIPart(part) &&
          (part.type === 'tool-prepareInquiry' ||
            part.type === 'tool-requestContactDetails') &&
          part.state === 'output-available',
      ),
    )
    .at(-1)
  const allowedLinks = useMemo(() => {
    const studies = caseStudies.map(publicWorkRecord)
    const paths = [
      '/',
      '/about',
      '/#work',
      ...learnReferences.map(([, path]) => path),
      '/#services',
      '/#engagements',
      '/privacy',
      workshopPaths[workshop ? locale : 'en'],
      ...services.flatMap((service) => {
        const route = servicePageRoute(service)
        return route ? [`/services/${route.slug}`] : []
      }),
      ...studies.map((study) => `/work/${study.slug}`),
    ]
    return new Set([
      ...paths,
      ...paths.map((path) => new URL(path, publicEnv.VITE_SITE_URL).href),
      `mailto:${contactEmail}`,
      ...profileLinks.map((profile) => profile.url),
      ...portfolioLinks,
      ...studies.flatMap((study) =>
        [study.repositoryUrl, study.demoUrl].filter((url): url is string =>
          Boolean(url),
        ),
      ),
    ])
  }, [caseStudies, contactEmail, services, workshop, locale])
  const loadingConversation =
    availability === 'loading' || (restoringResponse && messages.length === 0)
  useEffect(() => {
    if (sessionVersion > 0) followLatest.current = true
    const abort = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    async function restore() {
      try {
        const response = await fetch(chatSessionUrl, {
          signal: abort.signal,
        })
        const result = (await response.json()) as {
          available?: boolean
          revision?: number
          messages?: UIMessage[]
          receipts?: Record<string, 'saved' | 'expired'>
          contactDrafts?: Record<string, ContactDraft>
          bookingReceipts?: Record<string, BookingReceipt>
          generating?: boolean
          verificationRequired?: boolean
          bookingAvailable?: boolean
        }
        if (abort.signal.aborted) return
        connection.setRevision(result.revision ?? 0)
        for (const message of result.messages ?? []) {
          for (const part of message.parts) {
            if (isToolUIPart(part) && part.type === 'tool-flagOffTopicRequest')
              seenScopeTools.current.add(part.toolCallId)
            if (
              isToolUIPart(part) &&
              part.state === 'output-available' &&
              ['tool-requestContactDetails', 'tool-prepareInquiry'].includes(
                part.type,
              )
            ) {
              seenInquiryTools.current.add(part.toolCallId)
              inquiryRequested.current = true
            }
          }
        }
        setRestoredMessageIds(
          (previous) =>
            new Set([
              ...previous,
              ...(result.messages ?? []).map((message) => message.id),
            ]),
        )
        setMessages(result.messages ?? [])
        setReceipts(result.receipts ?? {})
        setContactDrafts(result.contactDrafts ?? {})
        setBookingReceipts(result.bookingReceipts ?? {})
        setVerificationRequired(Boolean(result.verificationRequired))
        setBookingAvailable(Boolean(result.bookingAvailable))
        setRestoringResponse(Boolean(result.generating))
        setAvailability(
          response.ok && result.available ? 'ready' : 'unavailable',
        )
        if (result.generating) timer = setTimeout(() => void restore(), 1500)
      } catch {
        if (!abort.signal.aborted) {
          setRestoringResponse(false)
          setAvailability('unavailable')
        }
      }
    }
    void restore()
    return () => {
      abort.abort()
      clearTimeout(timer)
    }
  }, [setMessages, sessionVersion, connection, chatSessionUrl])
  useEffect(() => {
    const element = textarea.current
    if (!element) return
    element.style.height = input ? 'auto' : '44px'
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`
  }, [input, loadingConversation])
  useEffect(() => {
    if (followLatest.current && (conversationSize > 2 || busy))
      latest.current?.scrollIntoView({ block: 'nearest' })
  }, [conversationSize, busy])
  const canSend =
    availability === 'ready' &&
    verified &&
    !busy &&
    !reconnecting &&
    !restoringResponse &&
    !atLimit

  async function send(text: string) {
    if (!text.trim() || !canSend) return
    followLatest.current = true
    setResponseNotice(null)
    clearError()
    if (messages.length === 0) captureAnalytics('chat_started')
    await sendMessage({ text: text.trim() })
  }
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (
      !input.trim() ||
      busy ||
      atLimit ||
      restoringResponse ||
      !verified ||
      availability !== 'ready'
    )
      return
    const text = input
    setInput('')
    await send(text)
  }
  async function clearConversation() {
    setReconnecting(true)
    setRestartError('')
    await stop()
    try {
      const response = await fetch(chatSessionUrl, { method: 'POST' })
      if (!response.ok)
        throw new Error(
          'The conversation couldn’t be restarted. Please try again.',
        )
      const result = (await response.json()) as { revision?: number }
      connection.setRevision(result.revision ?? 0)
      seenInquiryTools.current.clear()
      inquiryRequested.current = false
      setAvailability('loading')
      setMessages([])
      setReceipts({})
      setContactDrafts({})
      setBookingReceipts({})
      clearError()
      setInput('')
      setResponseNotice(null)
      setRestoringResponse(false)
      followLatest.current = true
      onVerificationToken('')
      setVerificationAttempt((value) => value + 1)
      setSessionVersion((value) => value + 1)
    } catch (restartFailure) {
      setRestartError(
        restartFailure instanceof Error
          ? restartFailure.message
          : 'Please retry restarting the conversation.',
      )
    } finally {
      setReconnecting(false)
    }
  }
  const headerActions = (
    <>
      {workshop && checkout && (
        <WorkshopCheckoutForm checkout={checkout} locale={locale} compact />
      )}
      {!workshop && (
        <button
          className="chat-header-action chat-header-action--contact"
          type="button"
          aria-label="Contact Rudolfs"
          title="Contact Rudolfs"
          disabled={!canSend}
          onClick={() =>
            void send(
              'I’d like to contact Rudolfs directly. Please open the contact details form.',
            )
          }
        >
          <span>Contact Rudolfs</span>
          <ActionIcon icon={MessageSquare} />
        </button>
      )}
      {!workshop && bookingAvailable && (
        <button
          className="chat-header-action chat-header-action--booking"
          type="button"
          aria-label="Book a meeting"
          disabled={!canSend}
          onClick={() => void send('I’d like to book a meeting with Rudolfs.')}
        >
          <span>Book a meeting</span>
          <ActionIcon icon={CalendarDays} />
        </button>
      )}
      <ThemeToggle />
      <button
        className="chat-restart"
        title={lv ? 'Sākt sarunu no jauna' : 'Restart chat'}
        type="button"
        aria-label={lv ? 'Sākt sarunu no jauna' : 'Restart chat'}
        disabled={reconnecting || availability === 'loading'}
        onClick={() => void clearConversation()}
      >
        <span>
          {lv
            ? reconnecting
              ? 'Atjauno…'
              : 'Sākt no jauna'
            : reconnecting
              ? 'Restarting…'
              : 'Restart chat'}
        </span>
        <ActionIcon icon={RotateCcw} />
      </button>
    </>
  )
  return (
    <main className="chat-page chat-page--live" id="main-content">
      {!loadingConversation && messages.length > 0 && (
        <h1 className="sr-only">
          {workshop ? copy.ask : 'Chat with Quantum Digital'}
        </h1>
      )}
      <div
        className="chat-background section-pattern section-pattern--hexagons"
        aria-hidden="true"
      />
      <header className="chat-topbar section-shell">
        <div className="chat-topbar-surface navigation-surface">
          <BrandLink />
          <div className="chat-topbar-actions">{headerActions}</div>
          <MobileMenu
            locale={locale}
            label={lv ? 'Sarunas darbības' : 'Chat actions'}
          >
            {headerActions}
          </MobileMenu>
        </div>
      </header>
      <div
        className="chat-scroll"
        ref={scroller}
        onScroll={() => {
          const element = scroller.current
          if (element)
            followLatest.current =
              element.scrollHeight - element.scrollTop - element.clientHeight <
              160
        }}
      >
        {loadingConversation && (
          <div className="chat-content">
            <ChatContentSkeleton
              label={lv ? 'Ielādē sarunu…' : 'Loading conversation…'}
            />
          </div>
        )}
        <div className="chat-content" hidden={loadingConversation}>
          {messages.length === 0 && (
            <header className="chat-header">
              {workshop ? (
                <>
                  <p className="eyebrow">{copy.lead}</p>
                  <h1 className="marketing-title">{copy.ask}</h1>
                  <p className="body-copy">{copy.description}</p>
                </>
              ) : (
                <>
                  <p className="eyebrow">
                    Quantum Digital / AI project assistant
                  </p>
                  <h1 className="marketing-title">
                    Let’s talk about <span>your project.</span>
                  </h1>
                  <p className="body-copy">
                    Start with what you want to build or improve. I’ll help you
                    explore the offer and prepare an inquiry for Rudolfs.
                  </p>
                  {mcpEnabled && (
                    <p className="chat-privacy chat-agent-intro">
                      Using your own AI assistant?{' '}
                      <Link to="/connect-agent" className="chat-agent-link">
                        Connect your agent
                      </Link>
                      .
                    </p>
                  )}
                </>
              )}
            </header>
          )}
          {serviceContext && (
            <p className="chat-service-context body-copy">
              Discussing {serviceContext.label}.{' '}
              <Link to="/services/$slug" params={{ slug: serviceContext.slug }}>
                View the service
              </Link>{' '}
              or{' '}
              <Link to="/chat" search={{}} replace>
                clear this topic
              </Link>
              .
            </p>
          )}
          <p className="chat-privacy">
            {workshop
              ? lv
                ? 'Jūs sarunājaties ar MI asistentu.'
                : 'You’re chatting with an AI assistant.'
              : 'You’re chatting with an AI assistant. A request is submitted only after you review the details and click confirm.'}{' '}
            <Link to="/privacy">
              {lv
                ? 'Kā tiek izmantota jūsu informācija (angliski)'
                : 'How your information is used'}
            </Link>
            {workshop && (
              <>
                {' · '}
                <Link to={workshopPaths[locale]}>
                  {lv
                    ? 'Konsultācijas informācija un cena'
                    : 'Session details and pricing'}
                </Link>
              </>
            )}
          </p>
          {availability === 'unavailable' && (
            <div className="chat-unavailable" role="status">
              <h2 className="section-title">
                {lv
                  ? 'Asistents pašlaik nav pieejams.'
                  : 'The assistant is currently unavailable.'}
              </h2>
              <p className="body-copy">
                {workshop ? (
                  <Link to={workshopPaths[locale]}>{copy.title}</Link>
                ) : (
                  <>
                    You can still browse the work and services, or email{' '}
                    <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. No
                    inquiry has been submitted.
                  </>
                )}
              </p>
            </div>
          )}
          <div
            className="chat-messages"
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((message) => (
              <ChatReveal
                as="article"
                entrance={!restoredMessageIds.has(message.id)}
                className={`chat-message chat-message--${message.role}`}
                key={message.id}
              >
                <p className="chat-message__author">
                  {message.role === 'user' ? 'You' : 'AI assistant'}
                </p>
                {message.parts.map((part, index) => {
                  const toolResult = (content: ReactNode) => (
                    <ChatReveal
                      key={
                        isToolUIPart(part)
                          ? `${part.toolCallId}:${part.state.startsWith('input-') ? 'pending' : part.state}`
                          : index
                      }
                      className="chat-tool-reveal"
                      entrance={!restoredMessageIds.has(message.id)}
                    >
                      {content}
                    </ChatReveal>
                  )
                  if (
                    isToolUIPart(part) &&
                    part.type === 'tool-flagOffTopicRequest'
                  )
                    return part.state === 'output-available' &&
                      offTopicWarningSchema.safeParse(part.output).success
                      ? toolResult(
                          <p className="chat-note">
                            That question is outside this chat’s scope. I can
                            help with project ideas, Quantum Digital’s work, or
                            questions about Rudolfs’s experience and interests.
                          </p>,
                        )
                      : null
                  if (part.type === 'text')
                    return message.role === 'assistant' ? (
                      <ChatText
                        key={index}
                        text={part.text}
                        allowedLinks={allowedLinks}
                      />
                    ) : (
                      <p className="chat-message__text" key={index}>
                        {part.text}
                      </p>
                    )
                  if (
                    isToolUIPart(part) &&
                    part.type === 'tool-requestContactDetails' &&
                    part.state === 'output-available'
                  ) {
                    const parsed = contactFormSchema.safeParse(part.output)
                    return parsed.success
                      ? toolResult(
                          <ChatContactForm
                            key={part.toolCallId}
                            form={parsed.data}
                            restoredDraft={contactDrafts[parsed.data.formId]}
                            active={Boolean(
                              activeDraft &&
                              isToolUIPart(activeDraft) &&
                              activeDraft.toolCallId === part.toolCallId,
                            )}
                            busy={busy || reconnecting || restoringResponse}
                            token={verificationToken}
                            verified={verified}
                            onConsumeToken={consumeToken}
                          />,
                        )
                      : null
                  }
                  if (
                    isToolUIPart(part) &&
                    part.type === 'tool-prepareInquiry' &&
                    part.state === 'output-available'
                  ) {
                    const parsed = preparedInquirySchema.safeParse(part.output)
                    return parsed.success
                      ? toolResult(
                          <InquiryReview
                            key={part.toolCallId}
                            draft={parsed.data}
                            receipt={receipts[parsed.data.draftId]}
                            active={
                              activeDraft &&
                              isToolUIPart(activeDraft) &&
                              activeDraft.toolCallId === part.toolCallId
                            }
                            busy={busy || reconnecting}
                            canEdit={!atLimit}
                            onEdit={() =>
                              void send(
                                'I want to change the inquiry details before submitting. Please ask what I would like to change.',
                              )
                            }
                          />,
                        )
                      : null
                  }
                  if (
                    part.type === 'tool-checkMeetingAvailability' &&
                    part.state === 'output-available'
                  ) {
                    const parsed = bookingOfferSchema.safeParse(part.output)
                    return parsed.success
                      ? toolResult(
                          <ChatBooking
                            key={part.toolCallId}
                            offerId={part.toolCallId}
                            offer={parsed.data}
                            restoredReceipt={bookingReceipts[part.toolCallId]}
                            active={bookingOfferId === part.toolCallId}
                            busy={busy || reconnecting || restoringResponse}
                            token={verificationToken}
                            verified={verified}
                            onConsumeToken={consumeToken}
                          />,
                        )
                      : null
                  }
                  if (isToolUIPart(part) && part.state === 'output-available')
                    return toolResult(
                      <ChatReference
                        key={part.toolCallId}
                        name={part.type}
                        output={part.output}
                        allowedLinks={allowedLinks}
                      />,
                    )
                  if (
                    isToolUIPart(part) &&
                    (part.state === 'input-streaming' ||
                      part.state === 'input-available')
                  )
                    return toolResult(
                      <p
                        key={part.toolCallId}
                        className="chat-note"
                        role="status"
                      >
                        {part.type === 'tool-prepareInquiry'
                          ? 'Preparing details for your review…'
                          : part.type === 'tool-requestContactDetails'
                            ? 'Opening the contact form…'
                            : part.type === 'tool-checkMeetingAvailability'
                              ? 'Checking meeting availability…'
                              : part.type === 'tool-checkWorkshopAvailability'
                                ? lv
                                  ? 'Pārbauda konsultācijas laikus…'
                                  : 'Checking workshop availability…'
                                : 'Looking up the published details…'}
                      </p>,
                    )
                  if (isToolUIPart(part) && part.state === 'output-error')
                    return toolResult(
                      <p key={index} className="feedback-error">
                        {part.type === 'tool-prepareInquiry'
                          ? 'The inquiry draft couldn’t be prepared. Please retry.'
                          : 'The published details couldn’t be loaded. Please retry.'}
                      </p>,
                    )
                  return null
                })}
              </ChatReveal>
            ))}
            {(restoringResponse || status === 'submitted') && (
              <ChatResponseSkeleton
                label={
                  restoringResponse
                    ? lv
                      ? 'Atjauno asistenta atbildi…'
                      : 'Restoring the assistant’s response…'
                    : lv
                      ? 'Asistents gatavo atbildi…'
                      : 'The assistant is thinking…'
                }
              />
            )}
            <div ref={latest} />
          </div>
          {messages.length === 0 &&
            availability === 'ready' &&
            !restoringResponse && (
              <motion.div
                className="starter-prompts"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
              >
                {(workshop
                  ? copy.plans.map(({ starter }) => starter)
                  : starterPrompts
                ).map((prompt) => (
                  <button
                    key={prompt}
                    disabled={busy || reconnecting || !verified}
                    onClick={() => void send(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </motion.div>
            )}
          {responseNotice &&
            messages.at(-1)?.id === responseNotice.id &&
            !busy &&
            !error && (
              <div className="chat-response-notice" role="status">
                <p>{responseNotice.text}</p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={atLimit || reconnecting || !verified}
                  onClick={() => {
                    setResponseNotice(null)
                    followLatest.current = true
                    void regenerate()
                  }}
                >
                  Retry response
                </Button>
              </div>
            )}
          {failure && (
            <div className="feedback-error" role="alert">
              <p>{failure.text}</p>
              <p className="chat-note">
                No inquiry is submitted by a chat response or a chat error.
              </p>
              {failure.retry && (
                <Button
                  variant="outline"
                  disabled={busy || reconnecting || atLimit || !verified}
                  onClick={() => {
                    clearError()
                    setResponseNotice(null)
                    followLatest.current = true
                    void regenerate()
                  }}
                >
                  Retry response
                </Button>
              )}
            </div>
          )}
          {atLimit && !failure && (
            <p className="chat-note" role="status">
              This conversation has reached its length limit. Clear it to start
              a new conversation.
            </p>
          )}
          {restartError && (
            <p className="feedback-error" role="alert">
              {restartError}
            </p>
          )}
        </div>
      </div>
      {loadingConversation && <ChatComposerSkeleton />}
      <div className="chat-dock" hidden={loadingConversation}>
        {verificationRequired && publicEnv.VITE_TURNSTILE_SITE_KEY && (
          <ChatTurnstile
            siteKey={publicEnv.VITE_TURNSTILE_SITE_KEY}
            attempt={verificationAttempt}
            onToken={onVerificationToken}
          />
        )}
        <form className="chat-composer" onSubmit={submit}>
          <label className="sr-only" htmlFor="chat-message">
            {lv ? 'Ziņa asistentam' : 'Message the assistant'}
          </label>
          <textarea
            id="chat-message"
            ref={textarea}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              workshop
                ? lv
                  ? 'Kādā darbā jums noderētu MI palīdzība?'
                  : 'What would you like AI to help with?'
                : 'What would you like to build or improve?'
            }
            maxLength={chatLimits.inputCharacters}
            rows={1}
            disabled={
              availability !== 'ready' ||
              atLimit ||
              reconnecting ||
              restoringResponse
            }
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                void submit(event)
              }
            }}
          />
          <div className="chat-composer__actions">
            {busy ? (
              <Button
                className="chat-send"
                variant="outline"
                type="button"
                aria-label={lv ? 'Apturēt' : 'Stop'}
                onClick={() => void stop()}
              >
                <Square size={16} aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="chat-send"
                aria-label={lv ? 'Sūtīt' : 'Send'}
                disabled={
                  !input.trim() ||
                  availability !== 'ready' ||
                  atLimit ||
                  reconnecting ||
                  restoringResponse ||
                  !verified
                }
              >
                <ArrowUp size={20} aria-hidden="true" />
              </Button>
            )}
          </div>
        </form>
        <p className="chat-dock-note">
          {workshop
            ? lv
              ? 'MI asistents · Darbnīcas konsultācijas'
              : 'AI assistant · Workshop questions'
            : 'AI assistant · Your inquiry is sent only after you confirm.'}
        </p>
      </div>
      <noscript>
        <p className="body-copy">
          Chat requires JavaScript. You can email {contactEmail} or browse the
          website.
        </p>
      </noscript>
    </main>
  )
}

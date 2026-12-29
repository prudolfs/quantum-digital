import { openChatMenu } from './chat-menu'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { caseStudies, engagements } from '../src/content/site'

const careCoordination = caseStudies.find(
  (study) => study.slug === 'care-coordination',
)!

function stream(events: Record<string, unknown>[]) {
  return (
    events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('') +
    'data: [DONE]\n\n'
  )
}
const textEvents = (text: string) => [
  { type: 'start', messageId: 'assistant-message' },
  { type: 'text-start', id: 'text' },
  { type: 'text-delta', id: 'text', delta: text },
  { type: 'text-end', id: 'text' },
]
const headers = {
  'Content-Type': 'text/event-stream',
  'x-vercel-ai-ui-message-stream': 'v1',
}

test('starter prompts show published case-study and engagement references with safe clickable text', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({ json: { available: true } }),
  )
  let requests = 0
  await page.route('**/api/chat', (route) => {
    requests++
    const body = route.request().postDataJSON()
    expect(body.messages.at(-1).parts[0].text).toBe(
      requests === 1
        ? 'Show me relevant work'
        : 'Let’s discuss working together',
    )
    const tool = requests === 1 ? 'getCaseStudy' : 'explainEngagements'
    const output =
      requests === 1
        ? {
            available: true,
            study: careCoordination,
            url: '/work/care-coordination',
          }
        : { engagements, url: '/#engagements' }
    return route.fulfill({
      headers,
      body: stream([
        ...textEvents(
          requests === 1
            ? '**Care Coordination** is relevant. [Read the example](/work/care-coordination), or explore [services](/#services). [Unknown link](https://invented.example) <script>alert(1)</script>'
            : 'Choose a focused project or ongoing engineering support.',
        ),
        {
          type: 'tool-input-available',
          toolCallId: `reference-${requests}`,
          toolName: tool,
          input: requests === 1 ? { slug: 'care-coordination' } : {},
        },
        {
          type: 'tool-output-available',
          toolCallId: `reference-${requests}`,
          output,
        },
        { type: 'finish', finishReason: 'stop' },
      ]),
    })
  })
  await page.goto('/chat')
  await expect(page.locator('.starter-prompts button')).toHaveCount(4)
  await expect(
    page.getByRole('button', { name: 'Send', exact: true }),
  ).toBeDisabled()
  await page
    .getByRole('button', { name: 'Show me relevant work', exact: true })
    .click()
  await expect(
    page.getByRole('complementary', { name: 'Referenced case study' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Read the example', exact: true }),
  ).toHaveAttribute('href', '/work/care-coordination')
  await expect(
    page.getByRole('link', { name: 'Unknown link', exact: true }),
  ).toHaveCount(0)
  await expect(page.locator('.chat-message__text strong')).toHaveText(
    'Care Coordination',
  )
  await expect(
    page.getByText('<script>alert(1)</script>', { exact: false }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Review your inquiry' }),
  ).toHaveCount(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.screenshot({
    path: `test-results/chat-references-${testInfo.project.name}.png`,
    fullPage: true,
  })
  await page
    .getByRole('link', { name: 'Read the case study', exact: false })
    .click()
  await expect(page).toHaveURL(/\/work\/care-coordination$/)
  await page.goto('/chat')
  await page
    .getByRole('button', {
      name: 'Let’s discuss working together',
      exact: true,
    })
    .click()
  await expect(
    page.getByRole('complementary', { name: 'Working together options' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Explore working together' }),
  ).toHaveAttribute('href', '/#engagements')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('stopping preserves partial text and clearing an active response starts a clean conversation', async ({
  page,
}) => {
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({ json: { available: true } }),
  )
  await page.addInitScript(() => {
    const original = window.fetch.bind(window)
    const state = {
      calls: [] as { messages: { parts: { text?: string }[] }[] }[],
      aborted: 0,
    }
    ;(window as unknown as { chatTest: typeof state }).chatTest = state
    // This helper must be serialized into the browser with the fixture.
    // eslint-disable-next-line unicorn/consistent-function-scoping
    const encode = (event: Record<string, unknown>) =>
      new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`)
    window.fetch = async (input, options) => {
      if (!String(input).endsWith('/api/chat')) return original(input, options)
      state.calls.push(JSON.parse(String(options?.body)))
      const pending = state.calls.length === 1 || state.calls.length === 3
      return new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(
              encode({
                type: 'start',
                messageId: `assistant-${state.calls.length}`,
              }),
            )
            controller.enqueue(encode({ type: 'text-start', id: 'answer' }))
            controller.enqueue(
              encode({
                type: 'text-delta',
                id: 'answer',
                delta: pending
                  ? 'A partial response that you can stop.'
                  : 'We can continue from here.',
              }),
            )
            if (pending)
              options?.signal?.addEventListener(
                'abort',
                () => {
                  state.aborted++
                  controller.error(new DOMException('Aborted', 'AbortError'))
                },
                { once: true },
              )
            else {
              controller.enqueue(encode({ type: 'text-end', id: 'answer' }))
              controller.enqueue(
                encode({ type: 'finish', finishReason: 'stop' }),
              )
              controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
              controller.close()
            }
          },
        }),
        {
          headers: {
            'Content-Type': 'text/event-stream',
            'x-vercel-ai-ui-message-stream': 'v1',
          },
        },
      )
    }
  })
  await page.goto('/chat')
  const input = page.getByRole('textbox', { name: 'Message the assistant' })
  await input.fill('Explain your work')
  await input.press('Enter')
  await expect(
    page.getByText('A partial response that you can stop.', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Stop', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Response stopped.')
  await input.fill('Continue, please')
  await input.press('Enter')
  await expect(
    page.getByText('We can continue from here.', { exact: true }),
  ).toBeVisible()
  await input.fill('Another question')
  await input.press('Enter')
  await expect(
    page.getByRole('button', { name: 'Stop', exact: true }),
  ).toBeVisible()
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Restart chat' }).click()
  await expect(page.locator('.chat-message')).toHaveCount(0)
  await expect(input).toHaveValue('')
  await expect(page.locator('.starter-prompts button')).toHaveCount(4)
  const state = await page.evaluate(
    () =>
      (
        window as unknown as {
          chatTest: { calls: { messages: unknown[] }[]; aborted: number }
        }
      ).chatTest,
  )
  expect(state.aborted).toBe(2)
  expect(JSON.stringify(state.calls[1].messages)).toContain(
    'A partial response that you can stop.',
  )
  await page
    .getByRole('button', { name: 'Show me relevant work', exact: true })
    .click()
  await expect(
    page.getByText('We can continue from here.', { exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () =>
        (
          window as unknown as {
            chatTest: { calls: { messages: unknown[] }[] }
          }
        ).chatTest.calls[3].messages.length,
    ),
  ).toBe(1)
})

test('failed responses can be retried and length-limit errors point to a new conversation', async ({
  page,
}) => {
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({ json: { available: true } }),
  )
  let calls = 0
  await page.route('**/api/chat', (route) => {
    calls++
    return calls === 1
      ? route.fulfill({ status: 503, json: { error: 'ASSISTANT_UNAVAILABLE' } })
      : calls === 2
        ? route.fulfill({
            headers,
            body: stream([
              ...textEvents('The retry succeeded.'),
              { type: 'finish', finishReason: 'stop' },
            ]),
          })
        : route.fulfill({ status: 413, json: { error: 'CONVERSATION_LIMIT' } })
  })
  await page.goto('/chat')
  const input = page.getByRole('textbox', { name: 'Message the assistant' })
  await input.fill('Start with a product idea')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('temporarily unavailable')
  await page.getByRole('button', { name: 'Retry response' }).click()
  await expect(
    page.getByText('The retry succeeded.', { exact: true }),
  ).toBeVisible()
  await input.fill('A follow-up question')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toContainText('length limit')
  await expect(
    page.getByRole('button', { name: 'Retry response' }),
  ).toHaveCount(0)
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Restart chat' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('.starter-prompts button')).toHaveCount(4)
})

test('long conversations reach a readable limit and clear back to the starter prompts', async ({
  page,
}) => {
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({ json: { available: true } }),
  )
  let count = 0
  await page.route('**/api/chat', (route) => {
    count++
    return route.fulfill({
      headers,
      body: stream([
        { type: 'start', messageId: `long-${count}` },
        { type: 'text-start', id: 'text' },
        {
          type: 'text-delta',
          id: 'text',
          delta: `Response ${count}: ${'Useful information. '.repeat(55)}`,
        },
        { type: 'text-end', id: 'text' },
        ...(count === 20
          ? [
              {
                type: 'tool-input-available',
                toolCallId: 'last-draft',
                toolName: 'prepareInquiry',
                input: {
                  name: 'Test Visitor',
                  email: 'visitor@example.com',
                  summary: 'Test a coordination app with a review workflow.',
                },
              },
              {
                type: 'tool-output-available',
                toolCallId: 'last-draft',
                output: {
                  draftId: 'last-held-draft',
                  details: {
                    name: 'Test Visitor',
                    email: 'visitor@example.com',
                    summary: 'Test a coordination app with a review workflow.',
                  },
                  expiresAt: Date.now() + 3600_000,
                },
              },
            ]
          : []),
        { type: 'finish', finishReason: 'stop' },
      ]),
    })
  })
  await page.goto('/chat')
  const input = page.getByRole('textbox', { name: 'Message the assistant' })
  for (let i = 1; i <= 20; i++) {
    await input.fill(`Question ${i}`)
    await input.press('Enter')
    await expect(
      page.getByText(`Response ${i}:`, { exact: false }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Stop', exact: true }),
    ).toHaveCount(0)
    if (await input.isDisabled()) break
  }
  await expect(input).toBeDisabled()
  await expect(
    page.getByRole('button', { name: 'Confirm and submit inquiry' }),
  ).toBeEnabled()
  await expect(
    page.getByRole('button', { name: 'Make changes' }),
  ).toBeDisabled()
  await expect(page.getByRole('status')).toContainText('length limit')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Restart chat' }).click()
  await expect(input).toBeEnabled()
  await expect(page.locator('.chat-message')).toHaveCount(0)
})

test('conversation restores after navigation and reload, with a bottom composer and server-backed restart', async ({
  page,
}, testInfo) => {
  let messages: unknown[] = []
  let revision = 0
  let rejectRestart = false
  await page.route('**/api/chat-session', (route) => {
    if (route.request().method() === 'POST') {
      if (rejectRestart)
        return route.fulfill({ status: 503, json: { error: 'unavailable' } })
      messages = []
      revision++
      return route.fulfill({ json: { revision } })
    }
    return route.fulfill({ json: { available: true, revision, messages } })
  })
  await page.route('**/api/chat', (route) => {
    const body = route.request().postDataJSON()
    expect(body.revision).toBe(revision)
    revision++
    messages = [
      ...body.messages,
      {
        id: 'restored-answer',
        role: 'assistant',
        parts: [{ type: 'text', text: 'Your conversation is saved.' }],
      },
    ]
    return route.fulfill({
      headers: { ...headers, 'X-QD-Revision': String(revision) },
      body: stream([
        { type: 'start', messageId: 'restored-answer' },
        { type: 'text-start', id: 'answer' },
        {
          type: 'text-delta',
          id: 'answer',
          delta: 'Your conversation is saved.',
        },
        { type: 'text-end', id: 'answer' },
        { type: 'finish', finishReason: 'stop' },
      ]),
    })
  })
  await page.goto('/')
  if (testInfo.project.use.isMobile)
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
  const homeLogo = await page
    .getByRole('link', { name: 'Quantum Digital home' })
    .boundingBox()
  await page.goto('/chat')
  const chatLogo = await page
    .getByRole('link', { name: 'Quantum Digital home' })
    .boundingBox()
  expect(Math.abs(homeLogo!.x - chatLogo!.x)).toBeLessThan(1)
  expect(homeLogo!.y + homeLogo!.height / 2).toBeCloseTo(
    chatLogo!.y + chatLogo!.height / 2,
    0,
  )
  await expect(page.locator('.site-header, .site-footer')).toHaveCount(0)
  const input = page.getByRole('textbox', { name: 'Message the assistant' })
  await input.fill('Explain relevant experience')
  await input.press('Enter')
  await expect(
    page.getByText('Your conversation is saved.', { exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Quantum Digital home' }).click()
  await page.goto('/chat')
  await expect(page.locator('.chat-message')).toHaveCount(2)
  await page.reload()
  await expect(
    page.getByText('Your conversation is saved.', { exact: true }),
  ).toBeVisible()
  const composer = await page.locator('.chat-composer').boundingBox()
  expect(composer!.y + composer!.height).toBeGreaterThan(
    page.viewportSize()!.height - 80,
  )
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.screenshot({
    path: `test-results/chat-workspace-${testInfo.project.name}.png`,
  })
  rejectRestart = true
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Restart chat' }).click()
  await expect(page.getByRole('alert')).toContainText('couldn’t be restarted')
  await expect(page.locator('.chat-message')).toHaveCount(2)
  rejectRestart = false
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Restart chat' }).click()
  await expect(page.locator('.chat-message')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.chat-message')).toHaveCount(0)
})

test('header contact action opens an editable tool form and requires review plus explicit confirmation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let messages: unknown[] = []
  let confirmed = false
  let draftPreparations = 0
  let submissions = 0
  const details = {
    name: 'Alex Founder',
    email: 'alex@example.com',
    summary: 'Build a coordination product with practical AI.',
  }
  const draft = {
    draftId: 'inline-draft',
    details,
    expiresAt: Date.now() + 3_600_000,
  }
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({
      json: {
        available: true,
        messages,
        contactDrafts: confirmed
          ? { 'contact-form': { ...draft, receipt: 'saved' } }
          : {},
      },
    }),
  )
  await page.route('**/api/chat', (route) => {
    const body = route.request().postDataJSON()
    const output = {
      formId: 'contact-form',
      details: { summary: details.summary },
    }
    messages = [
      ...body.messages,
      {
        id: 'contact-answer',
        role: 'assistant',
        parts: [
          {
            type: 'tool-requestContactDetails',
            toolCallId: 'contact-call',
            state: 'output-available',
            input: output.details,
            output,
          },
        ],
      },
    ]
    return route.fulfill({
      headers,
      body: stream([
        { type: 'start', messageId: 'contact-answer' },
        {
          type: 'tool-input-available',
          toolCallId: 'contact-call',
          toolName: 'requestContactDetails',
          input: output.details,
        },
        { type: 'tool-output-available', toolCallId: 'contact-call', output },
        { type: 'finish', finishReason: 'stop' },
      ]),
    })
  })
  await page.route('**/api/inquiry-drafts', (route) => {
    draftPreparations++
    expect(route.request().postDataJSON()).toMatchObject({
      contactFormId: 'contact-form',
      details,
    })
    return route.fulfill({ json: draft })
  })
  await page.route('**/api/inquiries', (route) => {
    submissions++
    confirmed = true
    return route.fulfill({
      json: { saved: true, inquiryId: 'confirmed-inline-inquiry' },
    })
  })
  await page.goto('/chat')
  await openChatMenu(page)
  await page
    .getByRole('button', { name: 'Contact Rudolfs', exact: true })
    .click()
  const form = page.getByRole('region', { name: 'Contact Rudolfs' })
  const name = form.getByRole('textbox', { name: 'Name', exact: true })
  const email = form.getByRole('textbox', { name: 'Email', exact: true })
  const summary = form.getByRole('textbox', {
    name: 'What would you like to discuss?',
  })
  await expect(form.locator('label')).toHaveText([
    'Name *',
    'Email *',
    'What would you like to discuss? *',
    'Timing',
    'Budget',
  ])
  await expect(summary).toHaveValue(details.summary)
  await email.fill('invalid-email')
  await email.blur()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(email).toHaveAccessibleDescription(
    'Please provide a valid email address.',
  )
  await expect(name).not.toHaveAttribute('aria-invalid')
  await summary.fill('Short note')
  await page.getByRole('button', { name: 'Review inquiry' }).click()
  await expect(name).toHaveAccessibleDescription('Please tell me your name.')
  await expect(summary).toHaveAccessibleDescription(
    'Please add a little more about the project.',
  )
  expect(draftPreparations).toBe(0)
  await name.fill(details.name)
  await email.fill(details.email)
  await summary.fill(details.summary)
  await expect(email).not.toHaveAttribute('aria-invalid')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Review inquiry' }).click()
  await expect(
    page.getByRole('heading', { name: 'Review your inquiry' }),
  ).toBeVisible()
  expect(submissions).toBe(0)
  await page.getByRole('button', { name: 'Make changes' }).click()
  await expect(email).toHaveValue(details.email)
  await expect(
    page.getByRole('textbox', { name: 'What would you like to discuss?' }),
  ).toHaveValue(details.summary)
  await page.getByRole('button', { name: 'Review inquiry' }).click()
  await expect(
    page.getByRole('heading', { name: 'Review your inquiry' }),
  ).toBeVisible()
  expect(draftPreparations).toBe(2)
  await page.getByRole('button', { name: 'Confirm and submit inquiry' }).click()
  await expect(page.getByRole('status')).toContainText('Your inquiry is saved')
  expect(submissions).toBe(1)
  await page.reload()
  await expect(page.getByRole('status')).toContainText('Your inquiry is saved')
  await expect(
    page.getByRole('button', { name: 'Confirm and submit inquiry' }),
  ).toHaveCount(0)
})

test('introductory call preferences and explicit confirmation stay in chat', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const start = '2026-11-24T12:00:00.000Z'
  const timeZone = 'Europe/Riga'
  const output = {
    status: 'available',
    date: '2026-11-24',
    timeZone,
    eventTypeId: 8047768,
    durationMinutes: 60,
    starts: ['2026-11-24T11:00:00.000Z', start, '2026-11-24T13:30:00.000Z'],
  }
  const receipt = { status: 'accepted', start, timeZone }
  const toolCallId = 'meeting-offer'
  const sundayRequest = '60 minutes on Sunday afternoon, please.'
  const nextDayRequest = 'Tuesday works.'
  let messages: unknown[] = []
  let confirmations = 0
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({
      json: {
        available: true,
        messages,
        bookingAvailable: true,
        bookingReceipts: confirmations ? { [toolCallId]: receipt } : {},
      },
    }),
  )
  await page.route('**/api/chat', (route) => {
    const body = route.request().postDataJSON()
    expect(body.timeZone).toBeTruthy()
    const userText = body.messages.at(-1).parts[0].text
    if (userText === 'I’d like to book a meeting with Rudolfs.') {
      return route.fulfill({
        headers,
        body: stream([
          ...textEvents('Would you prefer a 15-, 30-, or 60-minute call?'),
          { type: 'finish', finishReason: 'stop' },
        ]),
      })
    }
    const sunday = userText === sundayRequest
    if (!sunday) expect(userText).toBe(nextDayRequest)
    const answerId = sunday ? 'sunday-answer' : 'booking-answer'
    const responseToolId = sunday ? 'sunday-unavailable' : toolCallId
    const input = {
      weekday: sunday ? 'sunday' : 'tuesday',
      period: 'afternoon',
      durationMinutes: 60,
    }
    const result = sunday
      ? {
          status: 'empty',
          date: '2026-11-22',
          timeZone,
          closedDay: 'weekend',
        }
      : output
    messages = [
      ...body.messages,
      {
        id: answerId,
        role: 'assistant',
        parts: [
          {
            type: 'tool-checkMeetingAvailability',
            toolCallId: responseToolId,
            state: 'output-available',
            input,
            output: result,
          },
        ],
      },
    ]
    return route.fulfill({
      headers,
      body: stream([
        { type: 'start', messageId: answerId },
        {
          type: 'tool-input-available',
          toolCallId: responseToolId,
          toolName: 'checkMeetingAvailability',
          input,
        },
        {
          type: 'tool-output-available',
          toolCallId: responseToolId,
          output: result,
        },
        { type: 'finish', finishReason: 'stop' },
      ]),
    })
  })
  await page.route('**/api/chat-booking', (route) => {
    confirmations++
    expect(route.request().postDataJSON()).toMatchObject({
      offerId: toolCallId,
      eventTypeId: output.eventTypeId,
      start,
      name: 'Alex Founder',
      email: 'alex@example.com',
    })
    return route.fulfill({ json: receipt })
  })

  await page.goto('/chat')
  await openChatMenu(page)
  const book = page.getByRole('button', { name: 'Book a meeting', exact: true })
  await expect(book).toBeEnabled()
  const viewport = page.viewportSize()
  if (viewport && viewport.width <= 480) {
    for (const screenWidth of [viewport.width, 320]) {
      await page.setViewportSize({
        width: screenWidth,
        height: viewport.height,
      })
      const panel = page.locator('.mobile-menu-panel')
      await expect(panel.locator('nav button')).toHaveCount(4)
      expect(await panel.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
        screenWidth,
      )
      await expect(page.locator('.brand-link .brand-logo')).toHaveCSS(
        'width',
        '201px',
      )
      await expect(panel.locator('.brand-logo')).toHaveCSS('width', '201px')
    }
  }
  await book.click()
  await expect(page.locator('.mobile-menu-dialog')).not.toBeVisible()
  await expect(
    page.getByText('Would you prefer a 15-, 30-, or 60-minute call?'),
  ).toBeVisible()
  const composer = page.getByRole('textbox', { name: 'Message the assistant' })
  await composer.fill(sundayRequest)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(
    page.getByText(
      'Sunday, November 22 falls on a weekend and has no available meetings. What other day would work for you?',
    ),
  ).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'Book a meeting' }),
  ).toHaveCount(0)
  await composer.fill(nextDayRequest)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  const form = page.getByRole('region', { name: 'Book a meeting' })
  await expect(
    form.getByText('60 minutes · Tuesday, November 24 · Europe/Riga'),
  ).toBeVisible()
  await expect(form.getByRole('radio')).toHaveCount(3)
  await expect(form.getByLabel('Email', { exact: true })).toHaveCount(0)
  await form.getByRole('radio', { name: '14:00' }).check()
  await form.getByLabel('Name', { exact: true }).fill('Alex Founder')
  const email = form.getByLabel('Email', { exact: true })
  await email.fill('invalid-email')
  await form.getByRole('button', { name: 'Confirm booking' }).click()
  await expect(email).toHaveAccessibleDescription(
    'Please provide a valid email address.',
  )
  expect(confirmations).toBe(0)
  await email.fill('alex@example.com')
  await expect(email).not.toHaveAttribute('aria-invalid')
  expect(
    (await new AxeBuilder({ page }).include('.chat-contact-card').analyze())
      .violations,
  ).toEqual([])
  expect(confirmations).toBe(0)
  await form.getByRole('button', { name: 'Confirm booking' }).click()
  await expect(
    page.getByText('Meeting booked. Check your email for the invite.'),
  ).toBeVisible()
  await expect(
    page.getByRole('status', { name: 'Meeting booking' }),
  ).toContainText(/60 minutes · .*Nov 24.*14:00/)
  expect(confirmations).toBe(1)
  await page.reload()
  await expect(
    page.getByText('Meeting booked. Check your email for the invite.'),
  ).toBeVisible()
  await expect(
    page.getByRole('status', { name: 'Meeting booking' }),
  ).toContainText(/60 minutes · .*Nov 24.*14:00/)
  expect(confirmations).toBe(1)
  await expect(form).toHaveCount(0)
})

test('restored tool results cannot reactivate unpublished or abstract project links', async ({
  page,
}) => {
  const oldStudy = {
    ...careCoordination,
    slug: 'no-longer-published',
    repositoryUrl: 'https://private.example/old-repository',
  }
  const abstractStudy = {
    ...careCoordination,
    demoUrl: 'https://private.example/client-demo',
  }
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({
      json: {
        available: true,
        revision: 1,
        messages: [
          {
            id: 'saved-references',
            role: 'assistant',
            parts: [
              {
                type: 'text',
                text: 'Saved context: [Retrieval experiment](/learn/software-engineering/ai-hybrid-retrieval), [Camera coverage](/learn/robotics/camera-coverage), [Draft lesson](/learn/hidden), [Old project](/work/no-longer-published), [Old repository](https://private.example/old-repository), [Client demo](https://private.example/client-demo).',
              },
              {
                type: 'tool-getCaseStudy',
                toolCallId: 'old-reference',
                state: 'output-available',
                input: { slug: oldStudy.slug },
                output: {
                  available: true,
                  study: oldStudy,
                  url: `/work/${oldStudy.slug}`,
                },
              },
              {
                type: 'tool-getCaseStudy',
                toolCallId: 'abstract-reference',
                state: 'output-available',
                input: { slug: abstractStudy.slug },
                output: {
                  available: true,
                  study: abstractStudy,
                  url: `/work/${abstractStudy.slug}`,
                },
              },
            ],
          },
        ],
      },
    }),
  )
  await page.goto('/chat')
  await expect(page.locator('.chat-message')).toHaveCount(1)
  await expect(
    page.getByRole('link', {
      name: /Old project|Old repository|Client demo|Draft lesson/,
    }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('complementary', { name: 'Referenced case study' }),
  ).toHaveCount(1)
  await expect(
    page.getByRole('link', { name: 'Read the case study' }),
  ).toHaveAttribute('href', '/work/care-coordination')
  await expect(
    page.getByRole('link', { name: 'Retrieval experiment' }),
  ).toHaveAttribute('href', '/learn/software-engineering/ai-hybrid-retrieval')
  await expect(
    page.getByRole('link', { name: 'Camera coverage' }),
  ).toHaveAttribute('href', '/learn/robotics/camera-coverage')
  await expect(page.getByText('Saved context:', { exact: false })).toBeVisible()
})

test('shows yellow skeletons until each chat restores its own conversation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [path, savedMessage, loadingLabel] of [
    ['/chat', 'Saved project conversation', 'Loading conversation…'],
    [
      '/chat?service=ai-guidance',
      'Saved English guidance conversation',
      'Loading conversation…',
    ],
    [
      '/lv/chat?service=ai-guidance',
      'Saglabāta MI konsultācijas saruna',
      'Ielādē sarunu…',
    ],
  ] as const) {
    let finishRestore!: () => void
    const responseGate = new Promise<void>((resolve) => {
      finishRestore = resolve
    })
    await page.route('**/api/chat-session*', async (route) => {
      await responseGate
      await route.fulfill({
        json: {
          available: true,
          messages: [
            {
              id: 'restored',
              role: 'user',
              parts: [{ type: 'text', text: savedMessage }],
            },
          ],
        },
      })
    })
    try {
      await page.goto(path)
      await expect(
        page.getByRole('status').filter({ hasText: loadingLabel }),
      ).toBeVisible()
      await expect(
        page.locator('.chat-skeleton [data-slot="skeleton"]').first(),
      ).toBeVisible()
      await expect(page.locator('.chat-header h1')).toBeHidden()
      await expect(page.locator('.chat-privacy').first()).toBeHidden()
      await expect(page.locator('#chat-message')).toBeHidden()
      await expect(page.locator('.chat-message')).toHaveCount(0)
    } finally {
      finishRestore()
    }
    await expect(page.getByText(savedMessage, { exact: true })).toBeVisible()
    await expect(page.locator('.chat-skeleton')).toHaveCount(0)
    await expect(page.locator('#chat-message')).toBeVisible()
    await page.unroute('**/api/chat-session*')
  }
})

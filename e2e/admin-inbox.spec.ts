import { test, expect, type APIRequestContext } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ConvexHttpClient } from 'convex/browser'
import { parseEnv } from 'node:util'
import { readFileSync } from 'node:fs'
import { api, internal } from '../convex/_generated/api'
import type { Id } from '../convex/_generated/dataModel'
import type {
  FunctionReference,
  FunctionArgs,
  FunctionReturnType,
} from 'convex/server'

test.skip(
  process.env.ADMIN_E2E_ISOLATED !== '1',
  'Disposable local Convex backend only.',
)
test.describe.configure({ mode: 'serial' })
let owner: ConvexHttpClient
let storageState: Awaited<ReturnType<APIRequestContext['storageState']>>
// The local fixture's admin credential may invoke internal seeding mutations.
type LocalAdmin = Omit<ConvexHttpClient, 'mutation'> & {
  setAdminAuth(key: string): void
  mutation<F extends FunctionReference<'mutation', 'public' | 'internal'>>(
    reference: F,
    args: FunctionArgs<F>,
  ): Promise<FunctionReturnType<F>>
}
const ids: Id<'inquiries'>[] = []
const fullBrief =
  'We need an operations workspace to coordinate requests across our warehouses, integrate the existing ERP, and remove manual spreadsheet updates. The first phase should cover inventory visibility, approvals, audit history, and a reliable import path. Keep the existing reporting process intact.'
const summary = {
  overview:
    'A warehouse team needs a shared operations workspace connected to its ERP.',
  requirements: ['Inventory visibility', 'Approval workflow and audit history'],
  constraints: ['Keep the existing ERP and reporting process'],
  nextSteps: ['Review the current workflow together'],
  openQuestions: ['Which ERP version is in use?'],
}

const dateString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

test.beforeAll(async ({ request }) => {
  ids.length = 0
  const config = parseEnv(
    readFileSync(
      process.env.ADMIN_E2E_ENV_FILE ?? '.env.inbox-e2e.local',
      'utf8',
    ),
  )
  if (
    config.CONVEX_SELF_HOSTED_URL !== 'http://127.0.0.1:3310' ||
    !config.CONVEX_SELF_HOSTED_ADMIN_KEY
  )
    throw new Error('Use the disposable local backend.')
  const admin = new ConvexHttpClient(
    config.CONVEX_SELF_HOSTED_URL,
  ) as unknown as LocalAdmin
  admin.setAdminAuth(config.CONVEX_SELF_HOSTED_ADMIN_KEY)
  const status = await admin.query(api.auth.setupStatus, {})
  if (status.setupAvailable)
    await admin.mutation(api.auth.setupOwner, {
      email: 'owner@example.com',
      password: 'test-only-owner-password-123',
      confirmPassword: 'test-only-owner-password-123',
      setupKey: 'test-only-setup-key-with-over-32-characters',
    })
  const login = await request.post('/api/auth/sign-in/email', {
    headers: { Origin: 'http://127.0.0.1:3036' },
    data: {
      email: 'owner@example.com',
      password: 'test-only-owner-password-123',
    },
  })
  expect(login.ok()).toBe(true)
  storageState = await request.storageState()
  const token = await request.get('/api/auth/convex/token')
  owner = new ConvexHttpClient(config.CONVEX_SELF_HOSTED_URL)
  owner.setAuth((await token.json()).token)
  const names = [
    'Alex Reed',
    'Maya Patel',
    'Jonas Berg',
    'Sara Nilsson',
    'Tom Anders',
    'Nina Lewis',
    'Leo Martin',
    'Amelia Clark',
    'Oliver Grant',
    'Emma Wilson',
    'Liam Walker',
    'Sofia Evans',
    'Noah Harris',
    'Isla Carter',
    'Ben Collins',
    'Elena Martins',
  ]
  const run = crypto.randomUUID()
  for (const [index, name] of names.entries()) {
    const sessionHash = `inbox-e2e-${run}-${index}`
    const first = {
      id: `user-${index}`,
      role: 'user',
      parts: [{ type: 'text', text: fullBrief }],
    }
    const begun = await admin.mutation(internal.conversations.begin, {
      sessionHash,
      revision: 0,
      messages: JSON.stringify([first]),
    })
    await admin.mutation(internal.conversations.finish, {
      sessionHash,
      revision: begun.revision,
      message: JSON.stringify({
        id: `assistant-${index}`,
        role: 'assistant',
        parts: [
          {
            type: 'text',
            text: 'We discussed an ERP integration and a short workflow review. The exact ERP version is still unknown.',
          },
        ],
      }),
    })
    const draft = await admin.mutation(internal.inquiries.prepare, {
      sessionHash,
      details: {
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
        summary: fullBrief,
        timing: 'Next quarter',
        budget: 'EUR 10,000–20,000',
      },
    })
    const { inquiryId } = await admin.mutation(internal.inquiries.confirm, {
      sessionHash,
      draftId: draft.draftId,
    })
    ids.push(inquiryId)
    await owner.mutation(api.inquiries.updateStatus, {
      inquiryId,
      status: (['new', 'contacted', 'closed'] as const)[index % 3],
    })
  }
  await owner.mutation(api.inquiries.beginSummary, {
    inquiryId: ids.at(-1)!,
    requestId: 'e2e-summary',
  })
  await owner.mutation(api.inquiries.finishSummary, {
    inquiryId: ids.at(-1)!,
    requestId: 'e2e-summary',
    model: 'test-model',
    summary,
  })
})

test.afterAll(async () => {
  for (const inquiryId of ids)
    await owner
      ?.mutation(api.inquiries.remove, { inquiryId })
      .catch(() => undefined)
})

test.beforeEach(async ({ page }) => {
  await page.context().addCookies(storageState.cookies)
  await page.goto('/admin')
  await expect(
    page.getByRole('region', { name: 'Inquiry board', exact: true }),
  ).toBeVisible()
})

test('shows full details and saved summaries, and updates status', async ({
  page,
}, info) => {
  await expect(page.getByTestId('inquiry-card')).toHaveCount(16)
  await expect(page.getByTestId('inquiry-card').first()).not.toContainText(
    'Keep the existing reporting process intact',
  )
  expect(
    (
      await new AxeBuilder({ page })
        .exclude('[data-base-ui-focus-guard]')
        .analyze()
    ).violations,
  ).toEqual([])
  await page.screenshot({ path: info.outputPath('inbox.png'), fullPage: true })
  await page
    .getByTestId('inquiry-card')
    .first()
    .getByRole('button', { name: 'View inquiry' })
    .click()
  const dialog = page.getByRole('dialog')
  await expect(
    dialog.getByRole('combobox', { name: 'Inquiry status' }),
  ).toBeVisible()
  expect(
    (await dialog.getByRole('tablist').boundingBox())?.height,
  ).toBeLessThan(48)
  await expect(dialog.getByText(fullBrief, { exact: true })).toBeVisible()
  await expect(
    dialog.getByText(summary.overview, { exact: true }),
  ).toBeVisible()
  expect(
    (
      await new AxeBuilder({ page })
        .exclude('[data-base-ui-focus-guard]')
        .analyze()
    ).violations,
  ).toEqual([])
  await page.screenshot({
    path: info.outputPath('inquiry-details.png'),
    fullPage: false,
  })
  await dialog.getByRole('tab', { name: 'Conversation (2)' }).click()
  await expect(
    dialog.getByText('We discussed an ERP integration', { exact: false }),
  ).toBeVisible()
  await dialog.getByRole('tab', { name: 'Inquiry', exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Inquiry status' }).click()
  await page.getByRole('option', { name: 'Contacted', exact: true }).click()
  await expect(page.getByText('Status updated.', { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(
    page.getByRole('region', { name: 'Contacted' }).getByTestId('inquiry-card'),
  ).toHaveCount(6)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})

test('filters by calendar dates and supports cancelling and confirming deletion', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Filter by date: Any date' }).click()
  expect(
    (
      await new AxeBuilder({ page })
        .exclude('[data-base-ui-focus-guard]')
        .analyze()
    ).violations,
  ).toEqual([])
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const to = new Date(now.getFullYear(), now.getMonth() - 1, 2)
  await page.getByRole('button', { name: /previous month/i }).click()
  await page
    .locator(`button[data-day="${from.toLocaleDateString('en-US')}"]`)
    .click()
  await page
    .locator(`button[data-day="${to.toLocaleDateString('en-US')}"]`)
    .click()
  await page.getByRole('button', { name: 'Apply dates' }).click()
  await expect(page.getByTestId('inquiry-card')).toHaveCount(0)
  expect(new URL(page.url()).searchParams.get('from')).toBe(dateString(from))
  expect(new URL(page.url()).searchParams.get('to')).toBe(dateString(to))
  await page.getByRole('button', { name: 'Clear dates' }).click()
  const card = page.getByTestId('inquiry-card').first()
  const title = await card.locator('h3').innerText()
  const records = await owner.query(api.inquiries.list, {})
  const deletedId = records.find((inquiry) => inquiry.name === title)!._id
  await card
    .getByRole('button', { name: `Delete inquiry from ${title}` })
    .click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Cancel', exact: true })
    .click()
  await expect(
    page.getByTestId('inquiry-card').first().locator('h3'),
  ).toHaveText(title)
  await card
    .getByRole('button', { name: `Delete inquiry from ${title}` })
    .click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Delete inquiry', exact: true })
    .click()
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await expect(
    page.getByText('Inquiry deleted.', { exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: title, exact: true }),
  ).toHaveCount(0)
  await expect(
    owner.query(api.inquiries.detail, { inquiryId: deletedId }),
  ).rejects.toThrow('not found')
})

test('retains the internal thread and status when archiving and restoring a card', async ({
  page,
}) => {
  const card = page.getByTestId('inquiry-card').first()
  const name = await card.locator('h3').innerText()
  await card.getByRole('button', { name: 'View inquiry' }).click()
  const dialog = page.getByRole('dialog')
  await dialog
    .getByRole('textbox', { name: 'Internal message' })
    .fill('Review scope before replying.')
  await dialog.getByRole('button', { name: 'Save note' }).click()
  await expect(
    dialog.getByText('Review scope before replying.', { exact: true }),
  ).toBeVisible()
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await page
    .getByTestId('inquiry-card')
    .filter({ hasText: name })
    .getByRole('button', { name: 'Archive', exact: true })
    .click()
  await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'View archive' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'New', exact: true }),
  ).toHaveCount(0)
  const archived = page.getByTestId('inquiry-card').filter({ hasText: name })
  await archived.getByRole('button', { name: 'View inquiry' }).click()
  await expect(
    dialog.getByText('Review scope before replying.', { exact: true }),
  ).toBeVisible()
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
  await archived.getByRole('button', { name: 'Restore', exact: true }).click()
  await page.getByRole('button', { name: 'Back to inbox' }).click()
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
})

test('offers summary generation and preserves inquiry details when the provider is unavailable', async ({
  page,
}) => {
  await page
    .getByTestId('inquiry-card')
    .first()
    .getByRole('button', { name: 'View inquiry' })
    .click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Generate summary' }).click()
  await expect(
    page.getByText(
      'The conversation summary couldn’t be generated. Please try again.',
      { exact: true },
    ),
  ).toBeVisible()
  await expect(dialog.getByText(fullBrief, { exact: true })).toBeVisible()
  await expect(
    dialog.getByRole('button', { name: 'Generate summary' }),
  ).toBeEnabled()
})

test('keyboard users can dismiss a nested select before closing the inquiry and return to its card', async ({
  page,
}) => {
  const open = page
    .getByTestId('inquiry-card')
    .first()
    .getByRole('button', { name: 'View inquiry' })
  await open.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  const status = dialog.getByRole('combobox', { name: 'Inquiry status' })
  await status.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await expect(status).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(open).toBeFocused()
})

test('moves a dropped card immediately and rolls back a failed save', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Native drag and drop is exercised on desktop.')
  const source = page.getByRole('region', { name: 'New', exact: true })
  const destination = page.getByRole('region', { name: 'Closed', exact: true })
  const card = source.getByTestId('inquiry-card').first()
  const name = await card.locator('h3').innerText()
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  let started = false
  await page.route('**/*', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    started = true
    await pending
    await route.abort()
  })
  try {
    await card.dragTo(destination.locator('h2'))
    await expect.poll(() => started).toBe(true)
    await expect(
      destination.getByRole('heading', { name, exact: true }),
    ).toBeVisible()
    await expect(
      source.getByRole('heading', { name, exact: true }),
    ).toHaveCount(0)
  } finally {
    release()
  }
  await expect(source.getByRole('heading', { name, exact: true })).toBeVisible()
})

test('previews the insertion point and persists in-column order', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Native drag and drop is exercised on desktop.')
  const column = page.getByRole('region', { name: 'New', exact: true })
  const cards = column.getByTestId('inquiry-card')
  const first = await cards.first().getByRole('heading').innerText()
  const last = await cards.last().getByRole('heading').innerText()
  const source = column.getByTestId('inquiry-card').filter({ hasText: last })
  const anchor = column.getByTestId('inquiry-card').filter({ hasText: first })
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer())
  await source.dispatchEvent('dragstart', { dataTransfer })
  const box = (await anchor.boundingBox())!
  await anchor.dispatchEvent('dragover', { dataTransfer, clientY: box.y + 2 })
  await expect(
    column.locator('.inbox-drop-preview + article').getByRole('heading'),
  ).toHaveText(first)
  const saved = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.ok(),
  )
  await column
    .locator('.inbox-drop-preview')
    .dispatchEvent('drop', { dataTransfer })
  await saved
  await page.reload()
  await expect(cards.first().getByRole('heading')).toHaveText(last)
})

test('pages through archived inquiries and changes the number of rows', async ({
  page,
}) => {
  const active = await owner.query(api.inquiries.list, {})
  try {
    await Promise.all(
      active.map((inquiry) =>
        owner.mutation(api.inquiries.setArchived, {
          inquiryId: inquiry._id,
          archived: true,
        }),
      ),
    )
    await page.getByRole('button', { name: 'View archive' }).click()
    const rows = page.getByTestId('inquiry-card')
    await expect(rows).toHaveCount(10)
    const first = await rows.first().getByRole('heading').innerText()
    await page.getByRole('button', { name: 'Next archive page' }).click()
    await expect(rows).toHaveCount(active.length - 10)
    await expect(rows.first().getByRole('heading')).not.toHaveText(first)
    await expect(
      page.getByRole('button', { name: 'Next archive page' }),
    ).toBeDisabled()
    await page.getByRole('button', { name: 'Previous archive page' }).click()
    await expect(rows.first().getByRole('heading')).toHaveText(first)
    await page.getByLabel('Rows per page').selectOption('20')
    await expect(rows).toHaveCount(active.length)
  } finally {
    await Promise.all(
      active.map((inquiry) =>
        owner.mutation(api.inquiries.setArchived, {
          inquiryId: inquiry._id,
          archived: false,
        }),
      ),
    )
  }
})

test('loads older internal messages below the composer and keeps the scroll position', async ({
  page,
}) => {
  const card = page.getByTestId('inquiry-card').first()
  const name = await card.locator('h3').innerText()
  const inquiry = (await owner.query(api.inquiries.list, {})).find(
    (item) => item.name === name,
  )!
  const prefix = 'History check'
  for (let index = 1; index <= 52; index++)
    await owner.mutation(api.inquiries.addNote, {
      inquiryId: inquiry._id,
      text: `${prefix} ${index}`,
    })
  await card.getByRole('button', { name: 'View inquiry' }).click()
  const dialog = page.getByRole('dialog')
  const history = dialog.getByRole('region', { name: 'Message history' })
  const messages = history.locator('article')
  await expect(messages).toHaveCount(25)
  await expect(messages.first()).toContainText('History check 52')
  const composer = dialog.getByRole('textbox', { name: 'Internal message' })
  expect((await composer.boundingBox())!.y).toBeLessThan(
    (await history.boundingBox())!.y,
  )

  const position = await history.evaluate((element) => {
    element.scrollTop = element.scrollHeight
    return element.scrollTop
  })
  await expect(messages).toHaveCount(50)
  expect(await history.evaluate((element) => element.scrollTop)).toBe(position)
  await history.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  await expect(
    history.getByText('History check 1', { exact: true }),
  ).toBeVisible()
  await expect(
    history.getByRole('button', { name: 'Load older messages' }),
  ).toHaveCount(0)
  await composer.fill('Latest test note')
  await dialog.getByRole('button', { name: 'Save note' }).click()
  await expect(messages.first()).toContainText('Latest test note')
  await expect
    .poll(() => history.evaluate((element) => element.scrollTop))
    .toBe(0)
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 560 })
  const lastUpdated = dialog
    .getByRole('region', { name: 'Inquiry details' })
    .getByText('Last updated', { exact: true })
  await lastUpdated.scrollIntoViewIfNeeded()
  await expect(lastUpdated).toBeInViewport()
})

test('shows a message before saving and displays a placeholder while AI responds', async ({
  page,
}) => {
  await page
    .getByTestId('inquiry-card')
    .first()
    .getByRole('button', { name: 'View inquiry' })
    .click()
  const dialog = page.getByRole('dialog')
  const history = dialog.getByRole('region', { name: 'Message history' })
  await expect(history.getByText('Loading messages…')).toHaveCount(0)
  const composer = dialog.getByRole('textbox', { name: 'Internal message' })

  let release!: () => void
  const saving = new Promise<void>((resolve) => {
    release = resolve
  })
  const delaySave = async (route: import('@playwright/test').Route) => {
    if (route.request().method() === 'POST') await saving
    await route.continue()
  }
  await page.route('**/*', delaySave)
  try {
    await composer.fill('Optimistic test note')
    await composer.press('Shift+Enter')
    await composer.press('x')
    await expect(composer).toHaveValue('Optimistic test note\nx')
    await composer.fill('Optimistic test note')
    await composer.press('Enter')
    await expect(
      history.getByText('Optimistic test note', { exact: true }),
    ).toBeVisible()
    await expect(history.getByText('Saving…', { exact: true })).toBeVisible()
  } finally {
    release()
  }
  await expect(history.getByText('Saving…', { exact: true })).toHaveCount(0)
  await expect(
    history.getByText('Optimistic test note', { exact: true }),
  ).toHaveCount(1)
  await page.unroute('**/*', delaySave)

  const waiting = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/*', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    await waiting
    await route.abort()
  })
  try {
    await composer.fill('Help me follow up')
    const toggle = dialog.getByRole('button', {
      name: 'AI assistance',
      exact: true,
    })
    await composer.press('Control+Shift+Enter')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(composer).toHaveValue('Help me follow up')
    await expect(history.getByRole('status')).toHaveCount(0)
    await dialog
      .getByRole('button', { name: 'Post with AI assistance' })
      .click()
    await expect(
      history.getByText('Help me follow up', { exact: true }),
    ).toBeVisible()
    await expect(history.getByRole('status')).toContainText('Thinking…')
  } finally {
    release()
  }
  await expect(dialog.getByRole('alert')).toContainText(
    'AI assistance is unavailable',
  )
  await expect(composer).toHaveValue('Help me follow up')
  await expect(
    history.getByText('Help me follow up', { exact: true }),
  ).toHaveCount(0)
  await expect(history.getByRole('status')).toHaveCount(0)
  await composer.press('Meta+Shift+Enter')
  await expect(
    dialog.getByRole('button', { name: 'AI assistance', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false')
  const shortcutRequest = page.waitForRequest(
    (request) => request.method() === 'POST',
  )
  await composer.press('Control+Enter')
  await shortcutRequest
  await expect(dialog.getByRole('alert')).toContainText(
    'AI assistance is unavailable',
  )
  await expect(composer).toHaveValue('Help me follow up')
})

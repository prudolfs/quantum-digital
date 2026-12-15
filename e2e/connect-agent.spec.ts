import { openChatMenu } from './chat-menu'
import { expect, test } from '@playwright/test'

test('the public agent setup page copies its endpoint and explains pilot access', async ({
  page,
}) => {
  const copied: string[] = []
  await page.exposeFunction('recordCopiedMcpUrl', (value: string) =>
    copied.push(value),
  )
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) =>
          (
            window as unknown as {
              recordCopiedMcpUrl(value: string): Promise<void>
            }
          ).recordCopiedMcpUrl(value),
      },
    })
  })

  await page.goto('/connect-agent')
  await expect(
    page.getByRole('heading', { name: 'Connect your agent' }),
  ).toBeVisible()
  const copy = page.getByRole('button', { name: 'Copy MCP URL' })
  await expect(copy).toBeEnabled()
  const icon = copy.locator('.action-icon')
  await expect(icon).toHaveCSS('background-color', 'rgb(245, 184, 91)')
  await expect(icon).toHaveCSS('width', '36px')
  await expect(icon.locator('svg')).toHaveCSS('width', '20px')
  const buttonBounds = (await copy.boundingBox())!
  const iconBounds = (await icon.boundingBox())!
  expect(iconBounds.x + iconBounds.width / 2).toBeCloseTo(
    buttonBounds.x + buttonBounds.width / 2,
    0,
  )
  await copy.click()
  await expect(page.getByRole('status')).toHaveText('MCP URL copied.')
  expect(copied).toHaveLength(1)
  expect(copied).toEqual([new URL('/mcp', page.url()).href])
  const claude = page.getByLabel('Claude Code configuration')
  await expect(claude).toBeVisible()
  await expect(claude).toContainText('Bearer ${QUANTUM_DIGITAL_MCP_TOKEN}')
  await expect(claude).toContainText(copied[0])
  const client = page.getByRole('combobox', { name: 'MCP client' })
  await client.click()
  await page.getByRole('option', { name: 'Codex CLI' }).click()
  const codex = page.getByLabel('Codex CLI configuration')
  await expect(codex).toBeVisible()
  await expect(codex).toContainText(copied[0])
  await expect(codex).toContainText('--bearer-token-env-var')
  await client.click()
  await page.getByRole('option', { name: 'VS Code' }).click()
  const vscode = page.getByLabel('VS Code configuration')
  await expect(vscode).toBeVisible()
  await expect(vscode).toContainText(copied[0])
  await expect(vscode).toContainText('Bearer ${QUANTUM_DIGITAL_MCP_TOKEN}')
  await expect(
    page.getByRole('region', { name: 'VS Code setup example' }),
  ).toContainText('~/.copilot/mcp-config.json')
})

test('the enabled pilot setup opens from chat while its actions are blocked', async ({
  page,
}) => {
  test.skip(
    process.env.MCP_E2E_ENABLED !== '1',
    'Run with an enabled MCP pilot Worker',
  )
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({
      json: {
        available: true,
        bookingAvailable: true,
        verificationRequired: true,
      },
    }),
  )
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.abort(),
  )
  await page.goto('/chat')
  await openChatMenu(page)
  await expect(
    page.getByRole('button', { name: 'Book a meeting' }),
  ).toBeDisabled()
  await expect(
    page.getByRole('button', { name: 'Contact Rudolfs' }),
  ).toBeDisabled()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Connect your agent' }).click()
  await expect(page).toHaveURL(/\/connect-agent$/)
  await expect(page.getByRole('button', { name: 'Copy MCP URL' })).toBeVisible()
})

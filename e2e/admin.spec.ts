import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../convex/_generated/api'

// Requires a fresh, isolated local deployment and a build pointing to ports 3310/3311.
// These test credentials are never used in the connected cloud project.
test('owner setup, inquiry board, and subsequent sign-in', async ({
  page,
}, testInfo) => {
  test.skip(
    process.env.ADMIN_E2E_ISOLATED !== '1',
    'Run only against the isolated local admin test deployment.',
  )
  test.setTimeout(120_000)
  const backend = new ConvexHttpClient('http://127.0.0.1:3310')
  const setup = await backend.query(api.auth.setupStatus, {})
  expect(
    setup.configured,
    'Use the isolated local backend, never the cloud project',
  ).toBe(true)
  await page.goto('/admin')
  if (setup.setupAvailable) {
    await expect(
      page.getByRole('heading', { name: 'Create your owner account' }),
    ).toBeVisible()
    await page.getByLabel('Email', { exact: true }).fill('owner@example.com')
    await page
      .getByLabel('One-time setup key')
      .fill('incorrect-setup-key-over-32-characters')
    await page
      .getByLabel('Password', { exact: true })
      .fill('test-only-owner-password-123')
    await page
      .getByLabel('Confirm password')
      .fill('test-only-owner-password-123')
    await page.getByRole('button', { name: 'Create owner account' }).click()
    await expect(page.getByRole('alert')).toContainText('Setup failed')
    await page
      .getByLabel('One-time setup key')
      .fill('test-only-setup-key-with-over-32-characters')
    await page.getByRole('button', { name: 'Create owner account' }).click()
  } else {
    await page.getByLabel('Email', { exact: true }).fill('owner@example.com')
    await page
      .getByLabel('Password', { exact: true })
      .fill('test-only-owner-password-123')
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  }
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await expect(
    page.getByRole('region', { name: 'Inquiry board' }),
  ).toBeVisible()
  for (const stage of ['New', 'Contacted', 'Closed'])
    await expect(
      page.getByRole('region', { name: stage, exact: true }),
    ).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  await page.screenshot({
    path: `test-results/admin-inbox-${testInfo.project.name}.png`,
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(
    page.getByRole('button', { name: 'Sign in', exact: true }),
  ).toBeVisible()
  await expect(page.getByLabel('One-time setup key')).toHaveCount(0)
  await page.getByLabel('Email', { exact: true }).fill('owner@example.com')
  await page
    .getByLabel('Password', { exact: true })
    .fill('test-only-owner-password-123')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
})

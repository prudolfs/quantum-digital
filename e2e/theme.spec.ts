import { openChatMenu } from './chat-menu'
import { expect, test } from '@playwright/test'

test('dark by default, light on request, shared across pages and chat', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.route('**/api/chat-session', (route) =>
    route.fulfill({ json: { available: true, bookingAvailable: true } }),
  )
  await page.goto('/')
  const root = page.locator('html')
  await expect(root).toHaveCSS('background-color', 'rgb(3, 8, 18)')
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(root).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  if (isMobile) {
    await expect(page.locator('.mobile-menu-dialog')).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  }
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('.work-card-art').first()).toHaveCSS(
    'color-scheme',
    'dark',
  )
  await expect(page.locator('.site-footer')).toHaveCSS(
    'background-color',
    'rgb(3, 8, 18)',
  )
  const homeGlow = await page
    .locator('.hero-section')
    .evaluate((el) => getComputedStyle(el).backgroundImage)
  await page.goto('/about')
  await expect(page.locator('.about-hero')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('.site-header')).toHaveCSS('color-scheme', 'light')
  expect(
    await page
      .locator('.about-hero')
      .evaluate((el) => getComputedStyle(el, '::before').backgroundImage),
  ).toBe(homeGlow)
  await page.goto('/work/care-coordination')
  await expect(page.locator('.work-hero')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('.work-evidence')).toHaveCSS(
    'color-scheme',
    'light',
  )
  await page.goto('/services/product-development')
  await expect(page.locator('.work-hero')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('.work-model-host')).toHaveCSS(
    'background-image',
    'none',
  )
  await expect
    .poll(() =>
      page
        .locator('.work-model-poster')
        .evaluate((img) => (img as HTMLImageElement).currentSrc),
    )
    .toContain(isMobile ? 'product-light-mobile.webp' : 'product-light.webp')
  await page.goto('/chat')
  await openChatMenu(page)
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  if (isMobile) {
    await expect(page.locator('.mobile-menu-dialog')).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  }
  await expect(root).toHaveCSS('background-color', 'rgb(3, 8, 18)')
  await page.reload()
  await openChatMenu(page)
  await expect(
    page.getByRole('button', { name: 'Switch to light mode' }),
  ).toBeVisible()
})

test('wordmarks follow site theme changes and reloads independently of device appearance', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/')
  const header = page.locator('.brand-link .brand-logo')
  const menu = page.locator('.mobile-menu-heading .brand-logo')
  for (const [mode, fill] of [
    ['light', 'rgb(10, 37, 64)'],
    ['dark', 'rgb(254, 254, 254)'],
  ] as const) {
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('button', { name: `Switch to ${mode} mode` }).click()
    if (isMobile) {
      await expect(page.locator('.mobile-menu-dialog')).toBeHidden()
      await page.getByRole('button', { name: 'Open menu' }).click()
      await expect(menu.locator('path').last()).toHaveCSS('fill', fill)
    }
    await expect(header.locator('path').last()).toHaveCSS('fill', fill)
    await page.reload()
    await expect(header.locator('path').last()).toHaveCSS('fill', fill)
    await expect(header.locator('path').first()).toHaveCSS(
      'fill',
      'rgb(0, 174, 239)',
    )
  }
})

test('light pages keep the footer edge dark and restore the light browser tint on scroll up', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('qd-theme', 'light'))
  await page.goto('/about')
  const root = page.locator('html')
  const tint = page.locator('meta[name="theme-color"]')
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    /viewport-fit=cover/,
  )
  await expect(tint).toHaveAttribute('content', '#ffffff')
  // Wait for app hydration and initial scroll restoration.
  await expect(page.locator('.mobile-menu-toggle')).toBeAttached()
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  await expect(root).toHaveCSS('background-color', 'rgb(3, 8, 18)')
  await expect(tint).toHaveAttribute('content', '#030812')
  await expect(page.locator('.site-frame')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  )
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(root).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(tint).toHaveAttribute('content', '#ffffff')
})

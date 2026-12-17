import { expect, test } from '@playwright/test'

test('workshop pages link their localized equivalents and chats', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/chat-session?workshop=lv', (route) =>
    route.fulfill({ json: { available: true, bookingAvailable: true } }),
  )
  await page.goto('/services/diy-consulting')
  await expect(page).toHaveURL(/\/services\/ai-guidance$/)
  await expect(
    page.getByRole('heading', { name: 'Make AI useful' }),
  ).toBeVisible()
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /social-en\.png$/,
  )
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'LV', exact: true }).click()
  await expect(page).toHaveURL(/\/lv\/pakalpojumi\/mi-darbnica$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /social-lv\.png$/,
  )
  await page.getByRole('link', { name: 'Uzdot jautājumu par darbnīcu' }).click()
  await expect(page).toHaveURL(/\/lv\/chat\?service=diy-consulting$/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv')
  await expect(
    page.getByRole('button', { name: 'MI kā asistents' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Book a meeting' }),
  ).toHaveCount(0)
})

test('homepage links to four illustrated AI Guidance plans', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(
    page.locator('header a[href="/services/ai-guidance"]'),
  ).toHaveCount(0)
  await expect(
    page.locator('#engagements + #ai-guidance + section #questions-heading'),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Explore AI Guidance' }).click()
  await expect(page).toHaveURL(/\/services\/ai-guidance$/)
  const list = page.getByRole('tablist')
  await expect(list.getByRole('tab')).toHaveCount(4)
  if (isMobile)
    expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    )
  for (const name of [
    'AI assistant',
    'Business tool',
    'Customer requests',
    'Website & apps',
  ]) {
    await list.getByRole('tab', { name }).click()
    const panel = page.getByRole('tabpanel')
    await expect(panel.getByText('What you take away')).toBeVisible()
    const image = panel.locator('img')
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
})

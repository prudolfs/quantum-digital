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
  await expect(
    page.getByRole('heading', { name: 'Build it with AI' }),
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
    page.getByRole('button', { name: 'Izveidot reklāmas lapu' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Book a meeting' }),
  ).toHaveCount(0)
})

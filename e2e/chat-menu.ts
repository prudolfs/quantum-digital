import type { Page } from '@playwright/test'

export async function openChatMenu(page: Page) {
  if (await page.evaluate(() => matchMedia('(max-width: 850px)').matches)) {
    await page.getByRole('button', { name: 'Open menu' }).click()
  }
}

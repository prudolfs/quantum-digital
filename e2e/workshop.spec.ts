import { expect, test } from '@playwright/test'

for (const [path, question, chat] of [
  ['/services/ai-guidance', 'When can we meet?', '/chat'],
  ['/lv/pakalpojumi/mi-darbnica', 'Kad varam tikties?', '/lv/chat'],
]) {
  test(`availability FAQ opens the workshop chat from ${path}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    const faq = page.locator('.workshop-faq')
    await faq.getByText(question, { exact: true }).click()
    await expect(faq.getByText(/24 (hours|stundas)/)).toBeVisible()
    await faq.getByRole('link').click()
    await expect(page).toHaveURL(`${chat}?service=ai-guidance`)
  })
}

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
  const bio = page.locator('.workshop-services')
  await expect(bio).toContainText('Rūdolfs Puķītis')
  await expect(bio).toContainText('MCP integrācijas')
  await page.getByText('Ko iegūšu konsultācijā?').click()
  await expect(page.getByText(/tas būs atsevišķs projekts/)).toBeVisible()
  await page.getByRole('link', { name: 'Jautāt par MI konsultāciju' }).click()
  await expect(page).toHaveURL(/\/lv\/chat\?service=ai-guidance$/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv')
  await expect(
    page.getByRole('button', {
      name: 'Vai MI asistents var atbildēt uz jautājumiem, izmantojot mūsu dokumentus?',
    }),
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

test('legacy guidance chat links open four workshop prompts and a direct checkout action', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/chat-session?workshop=en', (route) =>
    route.fulfill({ json: { available: true, bookingAvailable: true } }),
  )
  await page.goto('/chat?service=diy-consulting')
  await expect(page).toHaveURL(/\/chat\?service=ai-guidance$/)
  await expect(page.locator('.starter-prompts button')).toHaveCount(4)
  await expect(
    page.getByPlaceholder('What would you like AI to help with?'),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Session details and pricing' }),
  ).toHaveAttribute('href', '/services/ai-guidance')
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
  const checkout = page.getByRole('button', {
    name: 'Pay and book a session',
    exact: true,
  })
  await expect(checkout).toBeVisible()
  const form = checkout.locator('..')
  await expect(form).toHaveAttribute('action', '/api/workshop-checkout')
  await expect(form).toHaveAttribute('method', 'post')
  await expect(form.locator('[name="locale"]')).toHaveValue('en')
  await expect(form.locator('[name="shownPrice"]')).toHaveValue(/^\d+$/)
  if (isMobile) {
    const alignment = await checkout.evaluate((button) => {
      const bounds = button.getBoundingClientRect()
      const menu = button.closest('nav')!.getBoundingClientRect()
      const icon = button.querySelector('.action-icon')!.getBoundingClientRect()
      return Math.max(
        Math.abs(bounds.width - menu.width),
        Math.abs(bounds.right - icon.right),
      )
    })
    expect(alignment).toBeLessThan(1)
  }

  if (await checkout.isEnabled()) {
    const shownPrice = await form.locator('[name="shownPrice"]').inputValue()
    const stripeUrl = 'https://checkout.stripe.com/c/pay/cs_test_example'
    await page.route(stripeUrl, (route) =>
      route.fulfill({ body: 'Test checkout' }),
    )
    // Pause native navigation to inspect the pending UI in the original document.
    await page.evaluate(() => {
      window.addEventListener('submit', (event) => event.preventDefault(), {
        once: true,
      })
    })
    await checkout.click()
    const pending = page.getByRole('button', { name: 'Opening checkout…' })
    await expect(pending).toBeDisabled()
    await expect(pending.locator('.lucide-loader-circle')).toBeVisible()

    await page.evaluate(() => {
      window.dispatchEvent(
        new PageTransitionEvent('pageshow', { persisted: true }),
      )
    })
    await expect(checkout).toBeEnabled()
    await page.route('**/api/workshop-checkout', (route) =>
      route.fulfill({ status: 303, headers: { location: stripeUrl } }),
    )
    const request = page.waitForRequest(
      (request) =>
        request.url().endsWith('/api/workshop-checkout') &&
        request.method() === 'POST',
    )
    await checkout.click()
    const payload = new URLSearchParams((await request).postData() ?? '')
    expect(payload.get('locale')).toBe('en')
    expect(payload.get('shownPrice')).toBe(shownPrice)
    await expect(page).toHaveURL(stripeUrl)
  }
})

test('returning from AI Guidance chat restores the transparent header at the top', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/chat-session?workshop=en', (route) =>
    route.fulfill({ json: { available: true } }),
  )
  await page.goto('/services/ai-guidance')
  const background = page.locator('.site-header .navigation-background')
  await expect(background).toHaveCSS('opacity', '0')
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Let’s talk', exact: true }).click()
  await expect(page).toHaveURL(/\/chat\?service=ai-guidance$/)
  await expect(background).toHaveCount(0)
  await page.getByRole('link', { name: 'Session details and pricing' }).click()
  await expect(page).toHaveURL(/\/services\/ai-guidance$/)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(background).toHaveCSS('opacity', '0')
})

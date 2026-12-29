import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const root = '/learn/robotics'
const sequence = [
  'electronics-essentials',
  'motors-and-feedback',
  'mobile-robots',
  'perception-and-navigation',
  'quadcopter-flight',
  'drone-missions',
].map((key) => root + '/topics/' + key)

test('Robotics paths, menus, examples and related labs form a complete reading sequence', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The server catalog is shared across devices')
  await page.goto(root)
  const listedPaths = await page
    .locator('.learn-row')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
  expect(listedPaths).toEqual(sequence)
  const report = await page.evaluate(async (paths) => {
    const cache = new Map<string, Document>()
    async function read(path: string) {
      const cached = cache.get(path)
      if (cached) return cached
      const response = await fetch(path)
      if (!response.ok) throw Error('Missing ' + path)
      const doc = new DOMParser().parseFromString(
        await response.text(),
        'text/html',
      )
      cache.set(path, doc)
      return doc
    }
    // oxlint-disable-next-line unicorn/consistent-function-scoping -- This helper runs inside the browser.
    const links = (doc: Document, selector: string) =>
      Array.from(doc.querySelectorAll<HTMLAnchorElement>(selector), (a) =>
        a.getAttribute('href')!,
      )
    const lessons = []
    for (const [index, path] of paths.entries()) {
      const articles = links(await read(path), '.learn-row')
      for (const [i, url] of articles.entries()) {
        const doc = await read(url)
        const previous = articles[i - 1] ?? path
        const next = articles[i + 1] ?? paths[index + 1] ?? path
        const related = links(doc, '#learn-next a')[0]
        if (
          !related?.endsWith('#experiment') ||
          [url, previous, next].includes(related.split('#')[0])
        )
          throw Error('Unrelated or repeated link at ' + url)
        for (const href of [
          related,
          ...links(doc, '.learn-markdown a[href^="/"]'),
        ]) {
          const [target, anchor] = href.split('#')
          const dest = await read(target)
          if (
            target.startsWith('/learn/') &&
            (!anchor || !dest.getElementById(anchor))
          )
            throw Error('Missing example ' + href + ' from ' + url)
        }
        lessons.push({
          url,
          labs: doc.querySelectorAll('.learn-experiment').length,
          breadcrumbs: links(doc, '.learn-breadcrumb-full a'),
          rail: links(doc, '.learn-lesson-rail .learn-lesson-links a'),
          mobile: links(doc, '.learn-mobile-lessons .learn-lesson-links a'),
          footer: links(doc, '.learn-lesson-end a'),
          expected: { articles, previous, next, path },
        })
      }
    }
    return lessons
  }, sequence)
  expect(new Set(report.map((entry) => entry.url)).size).toBe(30)
  expect(report.filter((entry) => entry.labs === 2)).toHaveLength(8)
  for (const entry of report) {
    const { articles, previous, next, path } = entry.expected
    expect([1, 2]).toContain(entry.labs)
    expect(entry.breadcrumbs, entry.url).toEqual(['/learn', root, path])
    expect(entry.rail, entry.url).toEqual(articles)
    expect(entry.mobile, entry.url).toEqual(articles)
    expect(entry.footer, entry.url).toEqual([previous, next])
  }
})

test('the inspection replay is accessible and suspends when the reader moves on', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(
    (theme) => localStorage.setItem('qd-theme', theme),
    isMobile ? 'light' : 'dark',
  )
  const requested: string[] = []
  page.on('request', (req) => requested.push(req.url()))
  await page.goto(root + '/inspection-log#experiment')
  const lab = page.locator('#experiment')
  const time = lab.getByRole('slider', { name: 'Time (s)' })
  await expect(time).toBeEnabled()
  expect(
    requested.filter((url) =>
      /\/(navigation-labs|mobile-labs|flight-labs)-.*\.js/.test(url),
    ),
  ).toEqual([])
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await lab.getByRole('button', { name: 'Rerun' }).press('Enter')
  await expect.poll(async () => Number(await time.inputValue())).toBeLessThan(2)
  await page
    .locator('#learn-next')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await expect(lab).not.toBeInViewport()
  const settle = () =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    )
  await settle()
  const held = await time.inputValue()
  await settle()
  await expect(time).toHaveValue(held)
  await lab.scrollIntoViewIfNeeded()
  await expect(time).not.toHaveValue(held)
})

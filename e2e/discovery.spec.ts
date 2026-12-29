import { learnReferences } from '../src/lib/learn-references'
import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

test('public search and AI indexes match the server-rendered pages', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000)
  const guide = await (await request.get('/llms.txt')).text()
  const xml = await (await request.get('/sitemap.xml')).text()
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]!)
  const learnPaths = urls
    .map((url) => new URL(url).pathname)
    .filter((path) => path.startsWith('/learn'))
  for (const [, path] of learnReferences) expect(learnPaths).toContain(path)
  expect(learnPaths.length).toBeGreaterThanOrEqual(118)
  expect(new Set(urls).size).toBe(urls.length)
  expect(xml.match(/<xhtml:link /g)).toHaveLength(6)
  expect(guide + xml).not.toMatch(
    /\/(admin|api|lv\/chat|rezervacija|booking)\b/,
  )
  for (const url of urls) {
    const path = new URL(url).pathname
    expect(guide).toContain('](' + url + ')')
    expect(
      (await page.goto(path, { waitUntil: 'domcontentloaded' }))?.status(),
      path,
    ).toBe(200)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      url,
    )
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute(
      'content',
      /noindex/,
    )
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      'content',
      await page.title(),
    )
    const graph = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    )['@graph']
    const entity = (type: string) =>
      graph.find((item: Record<string, string>) => item['@type'] === type)
    const profile = entity('Person')
    expect(entity('WebSite').publisher['@id']).toBe(profile['@id'])
    const document = entity(path === '/about' ? 'ProfilePage' : 'WebPage')
    expect(document['@id']).toBe(url)
    expect(document.inLanguage).toBe(
      await page.locator('html').getAttribute('lang'),
    )
    if (
      path.startsWith('/learn/') &&
      (await page.locator('article.learn-lesson').count())
    ) {
      const resource = graph.find((item: { '@type': string[] }) =>
        item['@type'].includes('LearningResource'),
      )
      expect(resource.author['@id']).toBe(profile['@id'])
      expect(resource.headline).toBe(
        await page.locator('article h1').innerText(),
      )
      expect(resource.hasPart.map((part: { url: string }) => part.url)).toEqual(
        await page
          .locator('article .learn-experiment')
          .evaluateAll((els, base) => els.map((el) => base + '#' + el.id), url),
      )
    }
    if (path.startsWith('/work/'))
      expect(entity('CreativeWork').author['@id']).toBe(profile['@id'])
    if (path.startsWith('/services/') || path.startsWith('/lv/'))
      expect(entity('Service').provider['@id']).toBe(profile['@id'])
    if (path.endsWith('/ai-guidance') || path.endsWith('/mi-darbnica')) {
      for (const lang of ['en', 'lv', 'x-default']) {
        await expect(
          page.locator('link[hreflang="' + lang + '"]'),
        ).toHaveAttribute(
          'href',
          lang === 'lv'
            ? /\/lv\/pakalpojumi\/mi-darbnica$/
            : /\/services\/ai-guidance$/,
        )
      }
    }
    if (path === '/') {
      const faq = page.locator('.faq-list details').first()
      await faq.locator('summary').click()
      await expect(faq.locator('p')).toBeInViewport()
      await expect(faq.locator('p').locator('..')).toHaveCSS('opacity', '1')
    }
  }
})

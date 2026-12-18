import { publicSections } from '@/lib/discovery'
import { origin } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'
import { fetchPublishedContent } from '@/server/content'

const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const sections = publicSections(await fetchPublishedContent())
        const urls = Object.values(sections)
          .flat()
          .map(({ path, alternates }) => {
            const links =
              alternates
                ?.map(
                  ({ hrefLang, href }) =>
                    `<xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escape(href)}"/>`,
                )
                .join('') ?? ''
            return `<url><loc>${escape(origin + path)}</loc>${links}</url>`
          })
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,
          {
            headers: { 'Content-Type': 'application/xml; charset=utf-8' },
          },
        )
      },
    },
  },
})

import { pageHead } from './seo'
import { publicEnv } from '@/env'
import {
  workshopCopy,
  workshopPaths,
  type WorkshopLocale,
} from '../../shared/workshop'

export function workshopHead(locale: WorkshopLocale) {
  const copy = workshopCopy[locale]
  const origin = new URL(publicEnv.VITE_SITE_URL).origin
  const head = pageHead(
    `${copy.title} | Quantum Digital`,
    copy.description,
    workshopPaths[locale],
  )
  const image = `${origin}/workshop/social-${locale}.png`
  return {
    ...head,
    meta: [
      ...head.meta.map((item) =>
        'property' in item && item.property === 'og:image'
          ? { ...item, content: image }
          : item,
      ),
      { property: 'og:locale', content: locale === 'lv' ? 'lv_LV' : 'en_GB' },
      { property: 'og:image:alt', content: copy.lead },
      { name: 'twitter:title', content: copy.title },
      { name: 'twitter:description', content: copy.description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: copy.lead },
    ],
    links: [
      ...head.links,
      ...Object.entries(workshopPaths).map(([hreflang, path]) => ({
        rel: 'alternate',
        hrefLang: hreflang,
        href: new URL(path, origin).href,
      })),
    ],
  }
}

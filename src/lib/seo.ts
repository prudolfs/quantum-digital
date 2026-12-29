import { profileLinks } from '@/content/site'
import { publicEnv } from '@/env'

export const origin = new URL(publicEnv.VITE_SITE_URL).origin
const site = {
  '@type': 'WebSite',
  '@id': origin + '/#website',
  url: origin + '/',
  name: 'Quantum Digital',
}

const person = {
  '@type': 'Person',
  '@id': origin + '/about#rudolfs',
  name: 'Rudolfs Pukitis',
  alternateName: 'Rūdolfs Puķītis',
  url: origin + '/about',
  sameAs: profileLinks.map(({ url }) => url),
  brand: { '@type': 'Brand', name: site.name },
}

type Entity =
  | { type: 'Service'; name: string; serviceType: string }
  | { type: 'CreativeWork'; name: string; genre: string }
  | {
      type: 'LearningResource'
      name: string
      subject: string
      level: string
      anchors: string[]
    }
  | { type: 'Person' }

type Options = {
  entity?: Entity
  locale?: 'en' | 'lv'
  imagePath?: string
  imageAlt?: string
}

export function pageHead(
  title: string,
  description: string,
  path: string,
  {
    entity,
    locale = 'en',
    imagePath = '/social-preview.png',
    imageAlt = 'Quantum Digital — Build better products. Put AI to work.',
  }: Options = {},
) {
  const url = new URL(path, origin).href
  const image = new URL(imagePath, origin).href
  const author = { '@id': person['@id'] }
  const main =
    entity?.type === 'LearningResource'
      ? {
          '@type': ['Article', 'LearningResource'],
          '@id': url + '#article',
          url,
          headline: entity.name,
          name: entity.name,
          description,
          author,
          publisher: author,
          inLanguage: locale,
          mainEntityOfPage: { '@id': url },
          about: entity.subject,
          educationalLevel: entity.level,
          learningResourceType: 'Interactive lesson',
          isAccessibleForFree: true,
          hasPart: entity.anchors.map((anchor) => ({
            '@type': 'WebPageElement',
            url: url + '#' + anchor,
            name: entity.name + ' experiment',
          })),
        }
      : entity?.type === 'Service'
        ? {
            '@type': 'Service',
            '@id': url + '#service',
            name: entity.name,
            serviceType: entity.serviceType,
            description,
            url,
            provider: author,
          }
        : entity?.type === 'CreativeWork'
          ? {
              '@type': 'CreativeWork',
              '@id': url + '#case-study',
              name: entity.name,
              genre: entity.genre,
              description,
              url,
              author,
              inLanguage: locale,
            }
          : undefined
  const graph = [
    person,
    ...(main ? [main] : []),
    { ...site, publisher: author },
    {
      '@type': entity?.type === 'Person' ? 'ProfilePage' : 'WebPage',
      '@id': url,
      url,
      name: title,
      description,
      inLanguage: locale,
      isPartOf: { '@id': site['@id'] },
      mainEntity: main ? { '@id': main['@id'] } : entity ? author : undefined,
    },
  ]
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: 'max-image-preview:large' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      {
        property: 'og:type',
        content: entity?.type === 'LearningResource' ? 'article' : 'website',
      },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: site.name },
      { property: 'og:locale', content: locale === 'lv' ? 'lv_LV' : 'en_GB' },
      { property: 'og:image', content: image },
      { property: 'og:image:alt', content: imageAlt },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: imageAlt },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graph,
        }).replaceAll('<', '\\u003c'),
      },
    ],
  }
}

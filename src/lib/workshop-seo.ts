import { pageHead, origin } from './seo'
import {
  workshopCopy,
  workshopPaths,
  type WorkshopLocale,
} from '../../shared/workshop'

export const workshopAlternates = Object.entries({
  ...workshopPaths,
  'x-default': workshopPaths.en,
}).map(([hrefLang, path]) => ({
  rel: 'alternate',
  hrefLang,
  href: new URL(path, origin).href,
}))

export function workshopHead(locale: WorkshopLocale) {
  const copy = workshopCopy[locale]
  const title =
    locale === 'lv'
      ? 'Privāta MI konsultācija tiešsaistē'
      : 'AI Guidance | Private AI Consultation'
  const head = pageHead(
    title + ' | Quantum Digital',
    locale === 'lv'
      ? '60 minūšu tiešsaistes konsultācijā ar Rūdolfu Puķīti izmēģiniet MI rīkus savam darba uzdevumam un saņemiet rīcības plānu vienā lappusē.'
      : 'Bring one task to a private 60-minute online AI consultation with Rudolfs Pukitis. Try AI tools together and leave with a one-page action plan.',
    workshopPaths[locale],
    {
      locale,
      imagePath: '/workshop/social-' + locale + '.png',
      imageAlt: copy.lead,
      entity: {
        type: 'Service',
        name: copy.title,
        serviceType: locale === 'lv' ? 'MI konsultācija' : 'AI consultation',
      },
    },
  )
  return { ...head, links: [...head.links, ...workshopAlternates] }
}

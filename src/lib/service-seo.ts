import type { findPublishedServicePage } from '@/content/service-pages'
import { pageHead } from './seo'

type ServicePageData = NonNullable<ReturnType<typeof findPublishedServicePage>>

export function servicePageHead({ service, route }: ServicePageData) {
  const path = `/services/${route.slug}`
  return pageHead(
    `${route.label} | Quantum Digital`,
    service.description,
    path,
    {
      entity: {
        type: 'Service',
        name: service.title,
        serviceType: route.label,
      },
    },
  )
}

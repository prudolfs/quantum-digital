import {
  caseStudies,
  services,
  positioning,
  commonQuestions,
} from '../src/content/site'
import type { PublishedContent } from './content'

export const defaultContent: PublishedContent = {
  caseStudies,
  services: services.map((service) => ({ ...service, art: service.id })),
  settings: {
    homeTitle: 'Quantum Digital | Product Engineering & Applied AI',
    homeDescription:
      'Rudolfs Pukitis builds web and mobile products, integrates AI and automates workflows for founders and product teams through Quantum Digital.',
    heroDescription: positioning.description,
    approachDescription: positioning.approach,
    contactEmail: 'info@quantumdigital.website',
    questions: commonQuestions.map((question) => ({ ...question })),
  },
}

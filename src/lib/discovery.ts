import { resources } from '@/modules/learn/resources'
import { previewSubjects } from '@/modules/learn/preview'
import { subjects } from '@/modules/learn/catalog.server'
import type { PublishedContent } from '../../shared/content'
import { servicePageRoute } from '../../shared/service-pages'
import { workshopPaths, workshopCopy } from '../../shared/workshop'
import { origin } from './seo'
import { workshopAlternates } from './workshop-seo'

type Entry = {
  path: string
  label: string
  summary: string
  alternates?: typeof workshopAlternates
}

export function publicSections({
  services,
  caseStudies,
}: PublishedContent): Record<string, Entry[]> {
  return {
    'Quantum Digital': [
      {
        path: '/',
        label: 'Overview',
        summary: 'Services, selected work and frequently asked questions.',
      },
      {
        path: '/about',
        label: 'Rudolfs Pukitis (Rūdolfs Puķītis)',
        summary: 'Engineering background and experience.',
      },
    ],
    Services: services.flatMap((service) => {
      const route = servicePageRoute(service)
      return route
        ? [
            {
              path: '/services/' + route.slug,
              label: route.label,
              summary: service.description,
            },
          ]
        : []
    }),
    'Private AI consultation': (['en', 'lv'] as const).map((locale) => ({
      path: workshopPaths[locale],
      label: workshopCopy[locale].lead,
      summary: workshopCopy[locale].artCaption,
      alternates: workshopAlternates,
    })),
    'Case studies': caseStudies.map((study) => ({
      path: '/work/' + encodeURIComponent(study.slug),
      label: study.title,
      summary: study.summary,
    })),
    Learn: [
      {
        path: '/learn',
        label: 'Learn',
        summary:
          'Interactive engineering notes and experiments by Rudolfs Pukitis.',
      },
      {
        path: '/learn/resources',
        label: resources.title,
        summary: resources.summary,
      },
    ],
    ...Object.fromEntries(
      subjects
        .filter((subject) => !previewSubjects.has(subject.slug))
        .map((subject) => {
          const root = '/learn/' + subject.slug
          return [
            'Learn · ' + subject.title,
            [
              { path: root, label: subject.title, summary: subject.summary },
              ...subject.paths.flatMap((path) => [
                {
                  path: root + '/topics/' + path.key,
                  label: path.title,
                  summary: path.summary,
                },
                ...path.sections.flatMap((section) =>
                  section.lessons.map((lesson) => ({
                    path: root + '/' + lesson.slug,
                    label: lesson.title,
                    summary: lesson.summary,
                  })),
                ),
              ]),
            ],
          ]
        }),
    ),
    'Contact and privacy': [
      {
        path: '/chat',
        label: 'Discuss a project',
        summary:
          'Start a conversation and review your inquiry before sending it.',
      },
      {
        path: '/privacy',
        label: 'Privacy',
        summary: 'How conversations, inquiries and bookings are handled.',
      },
    ],
  }
}

export function llmsText(content: PublishedContent) {
  const sections = Object.entries(publicSections(content)).map(
    ([heading, entries]) =>
      [
        '## ' + heading,
        '',
        ...entries.map(
          ({ path, label, summary }) =>
            `- [${label}](${origin}${path}): ${summary}`,
        ),
      ].join('\n'),
  )
  return (
    [
      '# Quantum Digital',
      '> ' + content.settings.homeDescription,
      ...sections,
    ].join('\n\n') + '\n'
  )
}

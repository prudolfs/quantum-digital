import { previewSubjects } from './preview'
import { pageHead } from '@/lib/seo'
import { lazyRouteComponent } from '@tanstack/react-router'
import learnCss from './learn.css?url'

export {
  loadLearnLesson,
  loadLearnLibrary,
  loadLearnPath,
  loadLearnSubject,
} from './catalog'
export const LibraryPage = lazyRouteComponent(
  () => import('./pages'),
  'LibraryPage',
)
export const SubjectPage = lazyRouteComponent(
  () => import('./pages'),
  'SubjectPage',
)
export const PathPage = lazyRouteComponent(() => import('./pages'), 'PathPage')
export const LessonPage = lazyRouteComponent(
  () => import('./lesson-page'),
  'LessonPage',
)

export function learnHead(
  title: string,
  description: string | undefined,
  path: string,
  resource?: { subject: string; level: string; anchors: string[] },
) {
  const head = pageHead(
    title + ' | Quantum Digital',
    description ?? 'Explore interactive engineering notes and experiments.',
    path,
    {
      imagePath: '/learn/social.png',
      imageAlt:
        'Quantum Digital Learn — Explore engineering concepts through interactive experiments. A quadcopter hovers above a landing target.',
      entity: resource
        ? { type: 'LearningResource', name: title, ...resource }
        : undefined,
    },
  )
  if (previewSubjects.has(path.split('/')[2])) {
    head.meta = head.meta.map((tag) =>
      'name' in tag && tag.name === 'robots'
        ? { ...tag, content: 'noindex, follow' }
        : tag,
    )
  }
  return {
    ...head,
    links: [...head.links, { rel: 'stylesheet', href: learnCss }],
  }
}

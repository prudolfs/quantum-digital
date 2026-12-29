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
      entity: resource
        ? { type: 'LearningResource', name: title, ...resource }
        : undefined,
    },
  )
  return {
    ...head,
    links: [...head.links, { rel: 'stylesheet', href: learnCss }],
  }
}

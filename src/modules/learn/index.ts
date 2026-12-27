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

export function learnHead(title: string, description?: string) {
  return {
    links: [{ rel: 'stylesheet', href: learnCss }],
    meta: [
      { title: `${title} | Quantum Digital` },
      { name: 'robots', content: 'noindex' },
      ...(description ? [{ name: 'description', content: description }] : []),
    ],
  }
}

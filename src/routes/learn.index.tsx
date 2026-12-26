import { createFileRoute } from '@tanstack/react-router'
import { learnHead, LibraryPage, loadLearnLibrary } from '@/modules/learn'

export const Route = createFileRoute('/learn/')({
  loader: () => loadLearnLibrary(),
  head: () => learnHead('Learn', 'Learn through diagrams and experiments.'),
  component: LearnRoute,
})

function LearnRoute() {
  return <LibraryPage {...Route.useLoaderData()} />
}

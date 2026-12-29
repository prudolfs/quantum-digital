import { createFileRoute } from '@tanstack/react-router'
import { learnHead, LibraryPage, loadLearnLibrary } from '@/modules/learn'

export const Route = createFileRoute('/learn/')({
  loader: async () => {
    await LibraryPage.preload?.()
    return loadLearnLibrary()
  },
  head: () =>
    learnHead(
      'Learn',
      'Explore interactive notes on machine learning, software engineering, animation and physics by Rudolfs Pukitis.',
      '/learn',
    ),
  component: LearnRoute,
})

function LearnRoute() {
  return <LibraryPage {...Route.useLoaderData()} />
}

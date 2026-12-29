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
      'Explore robotics, machine learning, software engineering, animation and physics through short notes and interactive experiments by Rudolfs Pukitis.',
      '/learn',
    ),
  component: LearnRoute,
})

function LearnRoute() {
  return <LibraryPage {...Route.useLoaderData()} />
}

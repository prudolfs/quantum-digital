import { createFileRoute, notFound } from '@tanstack/react-router'
import { learnHead, loadLearnSubject, SubjectPage } from '@/modules/learn'

export const Route = createFileRoute('/learn/$subject/')({
  loader: async ({ params }) => {
    const subject = await loadLearnSubject({ data: params })
    if (!subject) throw notFound()
    await SubjectPage.preload?.()
    return subject
  },
  head: ({ loaderData }) =>
    learnHead(loaderData?.title ?? 'Learn', loaderData?.summary),
  component: LearnSubjectRoute,
})

function LearnSubjectRoute() {
  return <SubjectPage {...Route.useLoaderData()} />
}

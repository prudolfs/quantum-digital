import { createFileRoute, notFound } from '@tanstack/react-router'
import { learnHead, loadLearnSubject, SubjectPage } from '@/modules/learn'

export const Route = createFileRoute('/learn/$subject/')({
  loader: async ({ params }) => {
    const subject = await loadLearnSubject({ data: params })
    if (!subject) throw notFound()
    await SubjectPage.preload?.()
    return subject
  },
  head: ({ loaderData, params }) =>
    learnHead(
      loaderData?.title ?? 'Learn',
      loaderData?.summary,
      '/learn/' + params.subject,
    ),
  component: LearnSubjectRoute,
})

function LearnSubjectRoute() {
  return <SubjectPage {...Route.useLoaderData()} />
}

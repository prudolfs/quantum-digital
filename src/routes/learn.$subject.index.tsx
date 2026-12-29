import { useEffect } from 'react'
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
  const subject = Route.useLoaderData()
  const navigate = Route.useNavigate()
  useEffect(() => {
    // Preserve bookmarks from the two-lab Robotics preview.
    if (subject.slug !== 'robotics') return
    const hash = window.location.hash
    const lesson =
      hash === '#rover'
        ? 'rover-power'
        : hash === '#hover'
          ? 'quadcopter-hover'
          : null
    if (lesson)
      void navigate({
        to: '/learn/$subject/$lesson',
        params: { subject: subject.slug, lesson },
        hash: 'experiment',
        replace: true,
      })
  }, [subject.slug, navigate])
  return <SubjectPage {...subject} />
}

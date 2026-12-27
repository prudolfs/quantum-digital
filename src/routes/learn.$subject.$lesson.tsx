import { createFileRoute, notFound } from '@tanstack/react-router'
import { learnHead, LessonPage, loadLearnLesson } from '@/modules/learn'

export const Route = createFileRoute('/learn/$subject/$lesson')({
  loader: async ({ params }) => {
    const lesson = await loadLearnLesson({ data: params })
    if (!lesson) throw notFound()
    await LessonPage.preload?.()
    return lesson
  },
  head: ({ loaderData }) =>
    learnHead(loaderData?.lesson.title ?? 'Learn', loaderData?.lesson.summary),
  component: LearnLessonRoute,
})

function LearnLessonRoute() {
  return <LessonPage {...Route.useLoaderData()} />
}

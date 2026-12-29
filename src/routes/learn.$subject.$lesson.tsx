import { createFileRoute, notFound } from '@tanstack/react-router'
import { learnHead, LessonPage, loadLearnLesson } from '@/modules/learn'

export const Route = createFileRoute('/learn/$subject/$lesson')({
  loader: async ({ params }) => {
    const lesson = await loadLearnLesson({ data: params })
    if (!lesson) throw notFound()
    await LessonPage.preload?.()
    if (typeof window !== 'undefined') {
      const { prepareExperiment } =
        await import('@/modules/learn/experiments/experiment')
      await Promise.allSettled(
        lesson.lesson.body.flatMap(({ lab }) =>
          lab ? [prepareExperiment(lab.id)] : [],
        ),
      )
    }
    return lesson
  },
  head: ({ loaderData, params }) =>
    learnHead(
      loaderData?.lesson.title ?? 'Learn',
      loaderData?.lesson.summary,
      '/learn/' + params.subject + '/' + params.lesson,
      loaderData
        ? {
            subject: loaderData.subject.title + ' · ' + loaderData.path.title,
            level: loaderData.lesson.difficulty,
            anchors: loaderData.lesson.body.flatMap(({ lab }) =>
              lab ? [lab.anchor] : [],
            ),
          }
        : undefined,
    ),
  component: LearnLessonRoute,
})

function LearnLessonRoute() {
  return <LessonPage {...Route.useLoaderData()} />
}

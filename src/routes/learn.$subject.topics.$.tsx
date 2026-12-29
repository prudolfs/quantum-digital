import { createFileRoute, notFound } from '@tanstack/react-router'
import { learnHead, loadLearnPath, PathPage } from '@/modules/learn'

export const Route = createFileRoute('/learn/$subject/topics/$')({
  loader: async ({ params: { subject, _splat: pathKey = '' } }) => {
    const path = await loadLearnPath({
      data: { subject, path: pathKey },
    })
    if (!path) throw notFound()
    await PathPage.preload?.()
    return path
  },
  head: ({ loaderData, params: { subject, _splat: key } }) =>
    learnHead(
      loaderData?.title ?? 'Learn',
      loaderData?.summary,
      '/learn/' + subject + '/topics/' + key,
    ),
  component: LearnPathRoute,
})

function LearnPathRoute() {
  return <PathPage {...Route.useLoaderData()} />
}

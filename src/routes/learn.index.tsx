import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/learn/')({
  head: () => ({
    meta: [
      { title: 'Learn | Quantum Digital' },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  component: LearnPreviewPage,
})

function LearnPreviewPage() {
  return (
    <article className="space-y-4">
      <h1 className="display-title">Learn</h1>
      <p className="body-copy">The learning library is under development.</p>
    </article>
  )
}

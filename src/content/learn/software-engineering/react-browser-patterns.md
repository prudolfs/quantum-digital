## Paging and lazy image loading

Cursor pagination returns the next position with the current results. Let the server determine when paging ends. Reset the query key when filters change, and use stable item IDs as keys. When a sentinel enters the viewport, request the next page if no fetch is active. Keep a Load more button for keyboard users or browsers without an observer. Provide an explicit retry and end-of-list state. For a very long session, combine paging with virtualization or limit retained pages. [TanStack infinite queries](https://tanstack.com/query/latest/docs/framework/react/reference/useInfiniteQuery) · [Intersection Observer](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)

For a gallery, start with image dimensions to reserve space, use `srcSet` and `sizes` to serve suitable resolutions, and add `loading="lazy"` to offscreen images. Keep the primary visible image eager. Use an observer when you need custom prefetch distance or visibility behavior that native lazy loading cannot express.

<!-- learn:experiment react-browser-patterns -->

## Example · Load the next page once

Scroll inside the topic list or use **Load more**. The first request for the second page fails deliberately so you can practice recovering without losing the items already shown.

```tsx
// src/App.tsx
import { QueryClient, QueryClientProvider, useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

type Item = { id: number; title: string }
type Page = { items: Item[]; next: number | undefined }
const total = 31
const pageSize = 10

function StudyFeed() {
  const container = useRef<HTMLDivElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const failSecondPage = useRef(true)
  const query = useInfiniteQuery({
    queryKey: ['study-feed'],
    initialPageParam: 0,
    retry: false,
    staleTime: Infinity,
    queryFn: async ({ pageParam, signal }): Promise<Page> => {
      await new Promise<void>((resolve) => setTimeout(resolve, 220))
      signal.throwIfAborted()
      if (pageParam === pageSize && failSecondPage.current) {
        failSecondPage.current = false
        throw new Error('Second page is temporarily unavailable.')
      }
      const end = Math.min(pageParam + pageSize, total)
      return {
        items: Array.from({ length: end - pageParam }, (_, index) => ({
          id: pageParam + index,
          title: `Practice exercise ${pageParam + index + 1}`,
        })),
        next: end < total ? end : undefined,
      }
    },
    getNextPageParam: (last: Page) => last.next,
  })
  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } = query

  useEffect(() => {
    const root = container.current
    const target = sentinel.current
    if (!root || !target || !hasNextPage || isFetching || isFetchNextPageError) return
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void fetchNextPage({ cancelRefetch: false })
    }, { root, rootMargin: '0px 0px 24px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError])

  const items = query.data?.pages.flatMap((page) => page.items) ?? []
  return (
    <>
      <h1>Practice feed</h1>
      <div ref={container} tabIndex={0} role="region" aria-label="Practice exercises" className="h-64 overflow-auto border border-slate-300 bg-white">
        <ol>
          {items.map((item) => <li className="border-b border-slate-200 px-3 py-2" key={item.id}>{item.title}</li>)}
        </ol>
        <div ref={sentinel} aria-hidden="true" className="h-1" />
      </div>
      <p role="status">
        {isFetching ? 'Loading exercises…' : query.isError ? query.error.message
          : hasNextPage ? `${items.length} exercises loaded.` : 'All exercises loaded.'}
      </p>
      {hasNextPage && (
        <button className="button primary" disabled={isFetching} onClick={() => void fetchNextPage({ cancelRefetch: false })}>
          {isFetchNextPageError ? 'Retry next page' : 'Load more'}
        </button>
      )}
      {query.isError && !items.length && (
        <button className="button" onClick={() => void query.refetch()}>Retry loading exercises</button>
      )}
    </>
  )
}

export default function App() {
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}><StudyFeed /></QueryClientProvider>
}
```

## Example · Pause a countdown without accumulating drift

Use this as an alternative `src/App.tsx`. Treat the interval as a refresh signal. Compute remaining time from a deadline so delayed callbacks do not add time to the countdown. Pause stores the remaining duration. A resumed timer starts with a new deadline.

<!-- learn:experiment timer-drift -->

```tsx
// src/App.tsx
import { useEffect, useState } from 'react'

const duration = 30_000

export default function App() {
  const [deadline, setDeadline] = useState<number | null>(null)
  const [remaining, setRemaining] = useState(duration)

  useEffect(() => {
    if (deadline === null) return
    const timer = setInterval(() => {
      const next = Math.max(0, deadline - performance.now())
      setRemaining(next)
      if (next === 0) setDeadline(null)
    }, 100)
    return () => clearInterval(timer)
  }, [deadline])

  function pause() {
    if (deadline === null) return
    setRemaining(Math.max(0, deadline - performance.now()))
    setDeadline(null)
  }

  return (
    <>
      <h1>Practice timer</h1>
      <div className="panel">
        <p role="timer" className="text-3xl tabular-nums">{Math.ceil(remaining / 1000)} seconds</p>
        <p role="status">{remaining === 0 ? 'Time is up.' : deadline === null ? 'Paused' : 'Running'}</p>
        <div className="flex flex-wrap gap-2">
          <button className="button primary" disabled={deadline !== null || remaining === 0}
            onClick={() => setDeadline(performance.now() + remaining)}>
            Start
          </button>
          <button className="button" disabled={deadline === null} onClick={pause}>Pause</button>
          <button className="button" onClick={() => {
            setDeadline(null)
            setRemaining(duration)
          }}>Reset</button>
        </div>
      </div>
    </>
  )
}
```

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.

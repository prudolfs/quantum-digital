## Effects synchronize with external systems

An Effect connects a committed component to a timer, subscription, browser API, or other external system. Include every reactive value the Effect reads. React compares dependencies with `Object.is`. With a dependency list, React cleans up the old setup before running a new one when dependencies change. An empty list describes a setup with no reactive dependencies. Omitting the list runs the Effect after each commit of the component. Root Strict Mode runs an extra development setup and cleanup cycle to reveal missing cleanup. Effects run on the client. [React useEffect](https://react.dev/reference/react/useEffect) · [Strict Mode](https://react.dev/reference/react/StrictMode)

Derive display data during render and submit user-initiated writes in event handlers. Treat older lifecycle methods as a migration aid. A subscription belongs in a setup with a matching cleanup, which can run many times as inputs change. When an Effect’s event handler needs the latest value without restarting a connection, an Effect Event can express that distinction. Values that truly control the connection still belong in the dependencies. [React useEffectEvent](https://react.dev/reference/react/useEffectEvent)

A ref stores a DOM node or mutable handle across renders. Updating it leaves the rendered output alone. Keep visible data in reactive state. Use `useLayoutEffect` for a pre-paint read or write, such as measuring a tooltip that visibly jumps if positioned later. It blocks paint, so keep the work short. For a library-backed external store, use its subscription hook or React’s `useSyncExternalStore`. [Layout effects](https://react.dev/reference/react/useLayoutEffect) · [External stores](https://react.dev/reference/react/useSyncExternalStore)

## Caching and cancellation

A custom Hook can share logic while each call keeps its own state. For a one-off request inside an Effect, handle response errors, cancel the request on cleanup, and guard against older results being applied after a new input. For shared remote state, TanStack Query owns the cache, error and pending states, invalidation, and background updates. Include every input affecting the response in the query key, and pass Query’s signal to the transport. In Query v5, `staleTime` defines how long data is fresh and `gcTime` controls retention after the last observer leaves. [TanStack Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)

<!-- learn:experiment react-effects-and-server-state -->

## Example · Debounce and cache a search

Type `react` or `router`. The timer delays starting a search. Requests are keyed by term, and the local fixture honors cancellation. Changing `staleTime` lets you compare fresh cache hits with revalidation.

<!-- learn:experiment search-delay -->

```tsx
// src/App.tsx
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

const topics = [
  { id: 'react', title: 'React rendering' },
  { id: 'router', title: 'TanStack Router' },
  { id: 'query', title: 'TanStack Query' },
  { id: 'forms', title: 'React forms' },
]

function useDebouncedValue(value: string, milliseconds: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), milliseconds)
    return () => clearTimeout(id)
  }, [value, milliseconds])
  return debounced
}

function searchTopics(term: string, signal: AbortSignal) {
  return new Promise<typeof topics>((resolve, reject) => {
    signal.throwIfAborted()
    const id = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve(topics.filter((topic) => topic.title.toLowerCase().includes(term)))
    }, 140)
    function abort() {
      clearTimeout(id)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
}

function TopicSearch() {
  const [input, setInput] = useState('')
  const term = input.trim().toLowerCase()
  const debounced = useDebouncedValue(term, 220)
  const ready = term === debounced && debounced !== ''
  const query = useQuery({
    queryKey: ['topics', debounced],
    queryFn: ({ signal }) => searchTopics(debounced, signal),
    enabled: ready,
    staleTime: 30_000,
  })

  return (
    <>
      <h1>Find a study topic</h1>
      <label className="field">
        Search topics
        <input className="control" type="search" value={input} onChange={(event) => setInput(event.target.value)} />
      </label>
      <div className="panel">
        <p role="status">
          {!term ? 'Enter a topic to search.' : !ready || query.isPending ? 'Searching…'
            : query.isError ? 'Search failed. Try again.' : `${query.data.length} results`}
        </p>
        {ready && query.isError && (
          <button className="button" onClick={() => void query.refetch()}>Retry search</button>
        )}
        {ready && query.data && (
          <ul className="list-disc pl-5">
            {query.data.map((topic) => <li key={topic.id}>{topic.title}</li>)}
          </ul>
        )}
      </div>
    </>
  )
}

export default function App() {
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}><TopicSearch /></QueryClientProvider>
}
```

## Related lessons

For app foreground events and connectivity, see [Queries, persistence, and offline behavior](/learn/software-engineering/react-native-feature-boundaries).

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.

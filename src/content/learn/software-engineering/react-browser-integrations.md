## GraphQL and cache ownership

A GraphQL query declares the fields the screen needs. Use generated operation and variable types when your schema is available. Pass GraphQL requests through TanStack Query when your app uses a query-key cache. Include the operation and its variables in the key. Handle the GraphQL response’s `errors` field even when HTTP returns success, and decide whether the screen can show partial data. For an existing Apollo Client project, a normalized cache can share object updates across queries. Choose one cache owner for each view’s remote state. [Apollo Client queries](https://www.apollographql.com/docs/react/data/queries)

Use a mutation to write data, then update or invalidate affected queries. If you need reactive collections, joins, and optimistic writes across local records, TanStack DB provides that model. TanStack Devtools can inspect supported libraries through plugins. [TanStack DB](https://tanstack.com/db/latest/docs/overview) · [TanStack Devtools](https://tanstack.com/devtools/latest/docs/overview)

## Real-time connections

Open a WebSocket in an Effect or in a shared connection service. Identify the connection by endpoint and subscription inputs, remove listeners and close it during cleanup, and model connecting, connected, and disconnected states. Validate incoming messages before updating the view. For real deployments, reconnect with bounded backoff, deduplicate messages by ID, and resync after gaps. For updates that change query-backed records, patch or invalidate the query cache. The browser WebSocket API has no built-in backpressure, so high-rate feeds need an explicit buffering, batching, or dropping policy. [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

<!-- learn:experiment react-browser-integrations -->

## Example · Compute a histogram in a worker

A worker runs the computation on a separate thread. Keep rendering in React. Use structured-cloneable messages and consider transferable buffers for large arrays. Terminate workers on teardown. For overlapping jobs, include a request identifier or replace the worker so an old reply cannot overwrite current work. [Vite web workers](https://vite.dev/guide/features.html#web-workers)

<!-- learn:experiment worker-bins -->

```ts
// src/histogram.worker.ts
/// <reference lib="webworker" />
export type Request = { count: number }
export type Reply = { bins: number[] }

declare const self: DedicatedWorkerGlobalScope

self.addEventListener('message', (event: MessageEvent<Request>) => {
  const bins: number[] = Array.from({ length: 10 }, () => 0)
  for (let index = 0; index < event.data.count; index++) {
    const sample = (Math.sin(index * 0.13) + 1) / 2
    const bucket = Math.min(9, Math.floor(sample * 10))
    bins[bucket] = bins[bucket]! + 1
  }
  self.postMessage({ bins } satisfies Reply)
})
```

```tsx
// src/App.tsx
import { useEffect, useRef, useState } from 'react'
import type { Reply, Request } from './histogram.worker'

type Result = { status: 'idle' | 'working' | 'error' } | { status: 'done'; bins: number[] }

export default function App() {
  const worker = useRef<Worker | null>(null)
  const [result, setResult] = useState<Result>({ status: 'idle' })

  useEffect(() => {
    const instance = new Worker(new URL('./histogram.worker.ts', import.meta.url), { type: 'module' })
    worker.current = instance
    instance.onmessage = (event: MessageEvent<Reply>) => {
      setResult({ status: 'done', bins: event.data.bins })
    }
    instance.onerror = () => setResult({ status: 'error' })
    return () => {
      instance.terminate()
      worker.current = null
    }
  }, [])

  function calculate() {
    if (!worker.current) return
    setResult({ status: 'working' })
    worker.current.postMessage({ count: 1_000_000 } satisfies Request)
  }

  return (
    <>
      <h1>Worker histogram</h1>
      <button className="button primary" disabled={result.status === 'working'} onClick={calculate}>
        Calculate histogram
      </button>
      <p role="status">
        {result.status === 'working' && 'Calculating…'}
        {result.status === 'error' && 'Calculation failed. Try again.'}
        {result.status === 'done' && 'Histogram ready.'}
      </p>
      {result.status === 'done' && (
        <ol className="panel" aria-label="Histogram bins">
          {result.bins.map((count, index) => (
            <li key={index} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm">Bin {index + 1}: {count.toLocaleString()}</span>
              <meter className="w-full" min={0} max={Math.max(...result.bins)} value={count} aria-label={`Bin ${index + 1} bar`} />
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
```

## Example setup

Use the practice project from [Components, rendering, and identity](/learn/software-engineering/react-components-and-state) and follow the file and dependency instructions in this lesson.

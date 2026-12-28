## Bound the cost of failure

Set a total deadline for a request or job, and an attempt timeout for each upstream call. Retry transient errors on reads or writes made idempotent by contract. Use a small retry budget with backoff and jitter so failing replicas do not amplify load. A circuit breaker temporarily rejects dependency calls after repeated failures, then permits limited trial requests. Bulkheads and bounded queues keep one failing dependency from exhausting the entire service.

Rate limits protect a service from excess arrivals. Concurrency limits protect resources already in use. Load-shed when the queue is full, track saturation, and prefer predictable latency to unlimited waiting. Horizontal replicas need consistent configuration, shared durable state, and health signals the load balancer can use.

## Diagnose the layer that is slow

Start with request latency percentiles, CPU, throughput, and dependency timing. Use `monitorEventLoopDelay` and event-loop utilization to distinguish JS stalls from idle time spent waiting on dependencies. A V8 CPU profile can locate hot JS and native callers. Watch RSS, heap usage, and external memory independently. Buffers can grow external memory without showing the same growth in `heapUsed`. Compare heap snapshots for suspected retention, and collect them on a controlled replica because they may stall execution and contain application data. [Node.js performance APIs](https://nodejs.org/api/perf_hooks.html) · [Using heap snapshots](https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot)

V8 compiles JavaScript and manages heap allocations and garbage collection. Its generational collector handles many short-lived objects cheaply. If an expanding cache, listener, or closure retains objects, the collector still sees their references. Compare warm and cold measurements because execution can change as a workload warms up. [V8 documentation](https://v8.dev/docs)

Collect structured logs, metrics, and traces with stable request context. Useful service signals include timeouts, retry counts, queue depth, pool wait, cache hit rate, and response size. Start with a modular service if one deployment and one database cover the job. For distributed writes, a transactional outbox records the event beside the data change. A relay publishes it, and consumers deduplicate by a stable event identity. A saga coordinates multi-step updates with compensations where compensation is possible.

<!-- learn:experiment node-reliability-and-performance -->

## Example · Retry an idempotent read

Save as `src/retry.ts` and run `node src/retry.ts`. The fixture fails twice and then succeeds. The retry function recognizes an explicitly transient error or an attempt deadline. In an HTTP integration, pass the signal to the transport and map selected upstream responses to the transient error. A caller can cancel both the active attempt and the waiting time between attempts.

```ts
// src/retry.ts
import { setTimeout as pause } from 'node:timers/promises'

export class RetryableReadError extends Error {}

export async function retryRead<T>(
  read: (signal: AbortSignal) => Promise<T>,
  overall = AbortSignal.timeout(1_000),
): Promise<T> {
  const maxAttempts = 3
  for (let attempt = 1; ; attempt++) {
    overall.throwIfAborted()
    const timeout = AbortSignal.timeout(200)
    const signal = AbortSignal.any([overall, timeout])

    try {
      const result = await read(signal)
      signal.throwIfAborted()
      return result
    } catch (error) {
      overall.throwIfAborted()
      const timedOut = timeout.aborted && (
        error === timeout.reason || (error instanceof Error && error.cause === timeout.reason)
      )
      if (attempt === maxAttempts || !(error instanceof RetryableReadError || timedOut)) throw error
      const delay = 25 * 2 ** (attempt - 1) + Math.floor(Math.random() * 20)
      await pause(delay, undefined, { signal: overall })
    }
  }
}

if (import.meta.main) {
  let calls = 0
  const result = await retryRead(async (signal) => {
    await pause(15, undefined, { signal })
    calls++
    if (calls < 3) throw new RetryableReadError('Temporary upstream failure')
    return { topics: 4 }
  })
  console.log({ calls, result })
}
```

## Related lessons

- [Reliability, diagnostics, and deployment](/learn/software-engineering/python-deployment) to compare request deadlines, retry budgets and shutdown across runtimes.

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

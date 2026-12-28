## Pick the isolation boundary

Worker threads run JavaScript in separate isolates, with their own event loops, in the same process. Use them for CPU-heavy JavaScript. Message passing can clone data or transfer an `ArrayBuffer`; shared memory needs synchronization. A worker pool amortizes startup cost and lets you bound queue depth. Size it for available CPU and measure the main-thread overhead of handing off results. Routine asynchronous network I/O generally needs no worker. [Node.js worker threads](https://nodejs.org/api/worker_threads.html)

A child process runs an external program or isolates a separate Node process. Use `execFile` with an executable and argument array for small bounded output, or `spawn` for streams. Validate arguments and control timeouts and output size. Node’s `child_process.fork()` starts another Node process with IPC. Cluster uses separate processes that can accept connections through a shared server handle. Behind a load balancer, independent replicas often fit deployment and restart tooling more directly. Per-process caches and in-memory sessions stay local to each process. [Node.js child processes](https://nodejs.org/api/child_process.html) · [Node.js cluster](https://nodejs.org/api/cluster.html)

<!-- learn:experiment node-workers-and-processes -->

## Example · Move a calculation to a worker

Save as `src/parallel.ts` and run `node src/parallel.ts`. It partitions a bounded calculation between workers and runs the current Node executable as a separate child process to print its version. The worker messages use a simple numeric result and the child runs without a shell.

```ts
// src/parallel.ts
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'

type Slice = { start: number; end: number }

function sumRoots({ start, end }: Slice) {
  let total = 0
  for (let index = start; index < end; index++) total += Math.sqrt(index)
  return total
}

function runWorker(slice: Slice) {
  return new Promise<number>((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: slice })
    worker.once('message', (result: number) => resolve(result))
    worker.once('error', reject)
    worker.once('exit', (code) => reject(new Error(`Worker exited before a result (${code})`)))
  })
}

if (isMainThread) {
  const totals = await Promise.all([
    runWorker({ start: 0, end: 500_000 }),
    runWorker({ start: 500_000, end: 1_000_000 }),
  ])
  const { stdout } = await promisify(execFile)(process.execPath, ['--version'], {
    timeout: 2_000,
    maxBuffer: 8_192,
  })
  console.log({ total: totals.reduce((sum, value) => sum + value, 0), childVersion: stdout.trim() })
} else {
  parentPort!.postMessage(sumRoots(workerData as Slice))
}
```

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

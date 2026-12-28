## Scheduling and bounded concurrency

The event loop runs callbacks in phases such as timers, poll, check, and close. A timer specifies the earliest time eligible to run. `setImmediate` runs in the check phase and is normally ordered before a zero-delay timer when both are scheduled inside an I/O callback. At the top level, the ordering can vary. Promise jobs and `queueMicrotask` use the microtask queue. Recursive scheduling can starve I/O. Prefer `queueMicrotask` for a portable microtask and account for ESM evaluation when comparing it with `process.nextTick`. [Node.js event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick) · [Microtasks and nextTick](https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick)

Use sequential `await` when one operation needs another’s result. Use `Promise.all` for independent operations in a small batch. It rejects early when one operation fails, while the other operations continue unless they honor a cancellation signal. For large inputs, bound concurrency before sending work to a pool or service. Await rejected promises at the owning boundary and preserve the original error with `cause` when translating it.

An `EventEmitter` calls its listeners synchronously in registration order. A promise returned by a listener needs explicit handling unless the emitter captures rejections. An unhandled `error` event is special and can throw. Remove subscriptions when an owner finishes. For callback APIs that follow the Node error-first convention, use the built-in promise variant or `util.promisify` when appropriate. [Node.js events](https://nodejs.org/api/events.html)

## Buffers and backpressure

A `Buffer` holds bytes. Decode bytes with their actual encoding. A chunk can end in the middle of a UTF-8 character, so use a decoder or a stream’s encoding support for incremental text. Use `fs/promises` for small files and streams for long or unbounded inputs. Readable, writable, duplex, and transform streams cover different data flow. Backpressure lets downstream consumers slow upstream producers. Use promise-based `pipeline` to connect streams, propagate errors, and honor a cancellation signal. [Node.js buffers](https://nodejs.org/api/buffer.html) · [Node.js streams](https://nodejs.org/api/stream.html)

<!-- learn:experiment -->

## Example · Compress a file without buffering it

Save as `src/compress.ts`. Run `node src/compress.ts notes.txt notes.txt.gz`. The output is first written in a private temporary directory beside the destination, then renamed after a successful pipeline. Use a new destination path. The final rename can replace an existing destination. The input and output should identify different files.

```ts
// src/compress.ts
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdtemp, rename, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createGzip } from 'node:zlib'

export async function compress(input: string, output: string, signal?: AbortSignal) {
  if (resolve(input) === resolve(output)) throw new Error('Choose a different destination.')
  const temporary = await mkdtemp(join(dirname(resolve(output)), '.gzip-'))
  const staged = join(temporary, 'output.gz')
  try {
    await pipeline(createReadStream(input), createGzip(), createWriteStream(staged), { signal })
    signal?.throwIfAborted()
    await rename(staged, output)
  } finally {
    await rm(temporary, { recursive: true, force: true })
  }
}

if (import.meta.main) {
  const [, , input, output] = process.argv
  if (!input || !output) throw new Error('Usage: node src/compress.ts INPUT OUTPUT')
  await compress(input, output)
}
```

## Related lessons

- [Async Python and concurrency](/learn/software-engineering/python-async-and-concurrency) to compare how each runtime cancels concurrent work.
- [Files, Server-Sent Events, and WebSockets](/learn/software-engineering/python-streaming-and-realtime) to compare streaming to a client with streaming through a Node pipeline.

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

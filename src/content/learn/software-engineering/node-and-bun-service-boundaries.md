## The browser timed out. Did the import happen?

The editor adds two lessons and uploads them together. The server may finish writing before the browser receives a response. If the editor tries again, the server sees the same request twice. The [mobile offline lesson](/learn/software-engineering/react-native-feature-boundaries) covers the client side of unreliable connectivity.

**Send import** to commit two rows and lose the reply. **Retry import** with the same ID and watch the row count. Then reset, choose **Return the saved receipt**, and run the same sequence again.

<!-- learn:experiment -->

## Find the boundary that owns the write

A bulk lesson import has three jobs. The HTTP handler reads and validates the request. The use case owns rules such as rejecting duplicate lesson IDs. A storage adapter writes progress and results. A CLI or worker can call the same use case without duplicating those rules.

In Node.js, a stream or async iterator can deliver validated batches. Bun's server uses a Fetch-style request and response. Keep each runtime's request, stream, and process APIs close to the transport. The import operation can consume a simple async iterable in either runtime.

```ts
type LessonBatch = { index: number; lessonIds: string[] }

async function importBatches(
  batches: AsyncIterable<LessonBatch>,
  commit: (batch: LessonBatch) => Promise<void>,
  signal: AbortSignal,
) {
  for await (const batch of batches) {
    signal.throwIfAborted()
    await commit(batch)
  }
}
```

Awaiting a commit before pulling the next batch avoids starting a separate write for every record at once. The producing stream still needs [backpressure to bound buffering](/learn/software-engineering/node-streams-and-backpressure), and the storage adapter needs its own timeout or cancellation support. An abort check between batches can stop the next write, while an in-flight write has its own outcome to reconcile.

## Keep runtime adapters small

For a CLI that reads a batch file, Node.js can adapt its stream to a Web stream. Bun can open a Web stream directly. Both can pass the bytes to the same decoding and batch-validation layer.

```ts
// Node.js adapter
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'

const source = Readable.toWeb(createReadStream('lessons.ndjson'))
```

```ts
// Bun adapter
const source = Bun.file('lessons.ndjson').stream()
```

## Account for the lost response

The two runs differ only in what the server does with a previously seen operation ID. The client cannot infer whether a write happened from the timeout. A server that records the outcome can use that ID to answer the second request without guessing.

For a real importer, bind the operation ID to its caller and request contents. Record the operation receipt and its write in the same transaction when they share one storage system. Concurrent requests need an atomic constraint or transaction around the ID. If an import is resumable by batch, assign stable batch IDs and record progress at the same boundary. A reused ID with different content should return a conflict. For example, an accepted result for `lesson-import-42` could record that batches 0 and 1 committed. A second request with the same payload can return that receipt. A second request that adds a third lesson is a different operation and needs a new ID.

If work must continue past the request's lifetime, hand it off to a durable job and return an ID the client can query. The [FastAPI lesson](/learn/software-engineering/fastapi-service-boundaries) applies the same boundary ideas in Python.

## Try it in a real feature

Design a 1,000-row import. Write down the stored state and client response for an invalid final batch, a slow destination, and a lost acknowledgement. Decide explicitly whether partial progress is acceptable and which operation ID makes it safe to retry.

## Further reading

- [Node.js stream documentation](https://nodejs.org/api/stream.html)
- [Bun HTTP server](https://bun.com/docs/runtime/http/server)

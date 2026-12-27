## The producer can get ahead

The lesson importer reads records quickly, but the destination can write only one record at a time. Breaking the input into chunks allows the importer to start before it has read the whole source. It still needs to decide how far ahead it can read.

In the [event-loop lesson](/learn/software-engineering/node-event-loop), a pending operation lets another request get a turn. In this example both sides can do their work asynchronously. The problem is the difference in their rates. If the producer keeps handing over records while the destination is busy, the unwritten records accumulate.

## Watch the same workload in two queues

Both runs start with 12 records and a producer that can send four per tick. The destination completes one record per tick by default. It drains work already in the queue before the producer sends more. A queue of four is the signal to pause.

**Step forward** twice. Compare how many records have finished and how many still occupy the destination. Then play through to the end and compare the peak queue sizes. Change the destination speed and predict what will happen to the gap. These are discrete model ticks, with each record counting as one unit.

<!-- learn:experiment -->

## Follow the signal back to the reader

After the first tick, both destinations have accepted four records. On the second tick, both complete one. The producer that ignores the signal sends another four, leaving seven queued. The producer that waits for the queue to drain sends zero, leaving three.

A Node writable gives this feedback through `write()`. A `false` result means the chunk was accepted and the producer should wait for `drain` before sending more. A retry of that accepted chunk would duplicate it. In this model, the pause keeps the queue at four records or fewer. In Node, `highWaterMark` is a threshold for signaling backpressure. Its units depend on the stream mode, and it does not cap total memory across the pipeline.

## Let the pipeline manage flow

Stream a local NDJSON file to a new archive file. Save this as `archive.mjs`, place a `lessons.ndjson` next to it, and run `node archive.mjs`.

```javascript
import { createReadStream, createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'

await pipeline(
  createReadStream('lessons.ndjson'),
  createWriteStream('archive.ndjson', { flags: 'wx' }),
)
```

The file streams work in byte chunks, which can span several records or stop partway through a line. To import records, add a parsing stage that preserves partial lines across chunks. `pipeline()` connects the stages, handles backpressure across them, and reports errors through the returned promise. The `wx` flag prevents the example from overwriting an existing archive.

When a generated importer starts a new promise for every incoming record, look for the limit on pending work. A stream can slow its own reads and still be paired with application code that starts unbounded writes to a database. Choose concurrency at the point where work becomes expensive. In [Service boundaries in Node.js and Bun](/learn/software-engineering/node-and-bun-service-boundaries), see how a batch importer waits for each commit and handles a retry after the response is lost.

## Further reading

- [Node.js: Streams](https://nodejs.org/api/stream.html)
- [Node.js: Backpressuring in streams](https://nodejs.org/learn/modules/backpressuring-in-streams)

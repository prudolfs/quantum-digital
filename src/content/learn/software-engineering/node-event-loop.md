## Two requests arrive at the same process

Request A starts a lesson import. In one version it waits 300 ms for a storage response. In another it spends 300 ms doing synchronous work in JavaScript. While A is in progress, request B asks for the lesson count. Its handler needs almost no time.

Both versions take 300 ms for A in this model. If all you measure is A's response time, the two runs look the same. What about the reader waiting for B?

## Predict when B can answer

The timeline starts when A begins. With B arriving at **100 ms**, predict how long it waits in each run. **Step forward** to its arrival and see which handler can run. Step again to see what happens at **300 ms**. Move B closer to the end of A and **Play timeline** to see how its wait changes. The times are simulated on one process and omit transport and response-writing time.

<!-- learn:experiment -->

## Follow the JavaScript thread

Node runs ordinary JavaScript callbacks on the event-loop thread for a given process's main context. A handler can start asynchronous I/O and suspend at an `await` while the operation is pending. That frees the thread to run other callbacks. When the result is available, Node can resume the handler when JavaScript has a turn. Depending on the operation, the work may be handled by the operating system or by a worker pool.

Synchronous JavaScript keeps running until it returns or otherwise yields. Adding the `async` keyword to a handler that parses a huge payload or runs a long loop leaves that work on the same thread. A synchronous filesystem call can also keep other callbacks waiting even though it spends time on I/O.

For the default timeline, B can respond at 100 ms while A waits for storage. During synchronous work, B's request may already have reached the machine, but its JavaScript handler first gets a turn at 300 ms. Its modeled wait is `300 − 100 = 200 ms`.

## Try the same comparison on localhost

Save this as `event-loop.mjs` and run `node event-loop.mjs`. The timer stands in for waiting on another system. The busy loop deliberately occupies the JavaScript thread for this short local demonstration.

```javascript
import { createServer } from 'node:http'
import { performance } from 'node:perf_hooks'
import { setTimeout as delay } from 'node:timers/promises'

const duration = 300

createServer(async (request, response) => {
  if (request.url === '/wait') {
    await delay(duration)
  }

  if (request.url === '/cpu') {
    const end = performance.now() + duration
    while (performance.now() < end) {
      // Occupy this process's JavaScript thread.
    }
  }

  response.end(request.url === '/count' ? '2\n' : 'ok\n')
}).listen(8080, '127.0.0.1')
```

In another terminal, start A and time B after a short delay. Change `/wait` to `/cpu` and repeat. Exact timings depend on scheduling and connection setup.

```bash
curl -s http://127.0.0.1:8080/wait >/dev/null &
sleep 0.1
curl -s -w 'B took %{time_total} s\n' http://127.0.0.1:8080/count
wait
```

When a generated handler looks asynchronous, locate each point where it waits and the synchronous work between those points. Measure an unrelated request during the slow operation. If that request stalls too, profile the synchronous work before deciding whether to shrink it, move it off the event-loop thread, or change the surrounding design.

In [Node.js streams and backpressure](/learn/software-engineering/node-streams-and-backpressure), follow the importer into a different question. If reading and writing can both proceed asynchronously, how far ahead should the reader get?

## Further reading

- [Node.js: The event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Node.js: Event-loop and worker-pool blocking](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)

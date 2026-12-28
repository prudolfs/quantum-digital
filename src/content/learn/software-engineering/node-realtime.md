## Choose the connection pattern

Polling repeats HTTP requests. Long polling holds a request until an update or timeout and then reconnects. Server-Sent Events stream updates over HTTP from server to client. A browser’s `EventSource` can reconnect and send a last event ID. WebSockets let both parties send messages over one persistent connection. Use a recoverable event sequence when clients must catch up after a gap. [Hono streaming helpers](https://hono.dev/docs/helpers/streaming) · [MDN EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)

Protect subscriptions with identity, authorization, and an origin policy appropriate to browser clients. Bound payload sizes, per-connection queues, and open connections. Use heartbeats and remove subscriptions on disconnect. On several replicas, broadcast through a shared event source or pub/sub system. Once SSE headers have been sent, report a stream failure with an event or close the stream. At shutdown, end streams and close upgraded sockets separately.

<!-- learn:experiment node-realtime -->

## Example · Stream progress and broadcast text

Install `ws` and `@types/ws`. Use the `upgradeWebSocket` helper built into `@hono/node-server`. The old `@hono/node-ws` package is deprecated. Run `node src/realtime.ts`. Inspect the event stream with `curl -N http://127.0.0.1:3001/progress`. For WebSockets, open two local clients and send a short string to `ws://127.0.0.1:3001/ws`. Node 26 has a global WebSocket client. The server below keeps the demo on loopback by default and broadcasts only within one process. [Hono Node WebSocket adapter](https://hono.dev/docs/getting-started/nodejs#websocket)

```ts
// src/realtime.ts
import { serve, upgradeWebSocket } from '@hono/node-server'
import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { WebSocket, WebSocketServer } from 'ws'
import { readConfig } from './config.ts'

const app = new Hono()
const sockets = new WebSocketServer({ noServer: true, maxPayload: 4096 })

app.get('/progress', (c) => streamSSE(c, async (stream) => {
  for (const [index, completed] of [0, 50, 100].entries()) {
    if (stream.aborted) return
    await stream.writeSSE({
      id: String(index + 1),
      event: 'progress',
      data: JSON.stringify({ completed }),
    })
    if (completed < 100) await stream.sleep(250)
  }
}))

app.get('/ws', upgradeWebSocket(() => ({
  onMessage(event, sender) {
    if (typeof event.data !== 'string' || event.data.length === 0 || event.data.length > 200) {
      sender.close(1008, 'Send 1–200 characters of text')
      return
    }

    const update = JSON.stringify({ type: 'message', text: event.data })
    for (const client of sockets.clients) {
      if (client.readyState !== WebSocket.OPEN) continue
      if (client.bufferedAmount > 64 * 1024) {
        client.terminate()
        continue
      }
      client.send(update)
    }
  },
})))

const config = readConfig({ ...process.env, PORT: process.env.PORT ?? '3001' })
const server = serve({
  ...config,
  fetch: app.fetch,
  websocket: { server: sockets },
}, ({ port }) => console.info(`Realtime listening on port ${port}`))

function shutdown() {
  server.close()
  for (const client of sockets.clients) client.terminate()
  sockets.close()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
```

## Related lessons

- [Files, Server-Sent Events, and WebSockets](/learn/software-engineering/python-streaming-and-realtime) to compare how each framework handles disconnects and cleans up a stream.

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

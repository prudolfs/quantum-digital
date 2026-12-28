## Tests that follow the boundary

Test the Hono API through requests to its application factory. Use separate socket tests for binding, upgrades, timeout behavior, and closing connections. Use temporary files and disposable databases for I/O tests. Test validation failures, empty pages, cursor transitions, and draining readiness alongside successful requests. Node’s test runner works with the TypeScript files used here. [Hono testing](https://hono.dev/docs/guides/testing) · [Node.js test runner](https://nodejs.org/api/test.html)

<!-- learn:experiment node-testing-and-deployment -->

## Example · Check API behavior

Copy [the Hono application factory](/learn/software-engineering/node-hono-api) and save this test. Run `node --test test/api.test.ts`.

```ts
// test/api.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createApp } from '../src/api.ts'

test('paginates through the catalog with a stable cursor', async () => {
  const app = createApp()
  const first = await app.request('/items?limit=2')
  assert.equal(first.status, 200)
  assert.ok(first.headers.get('x-request-id'))
  assert.deepEqual(await first.json(), {
    data: [{ id: 1, title: 'Streams' }, { id: 2, title: 'Workers' }],
    nextCursor: 2,
  })
  const second = await app.request('/items?after=2&limit=2')
  assert.deepEqual(await second.json(), {
    data: [{ id: 3, title: 'Hono' }, { id: 4, title: 'SQLite' }],
    nextCursor: null,
  })
})

test('validates writes and returns a resource URL', async () => {
  const app = createApp()
  const add = (title: string) => app.request('/items', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  assert.equal((await add('   ')).status, 400)
  const response = await add('  Diagnostics  ')
  assert.equal(response.status, 201)
  const location = response.headers.get('location')
  assert.equal(location, '/items/5')
  assert.deepEqual(await (await app.request(location!)).json(), { id: 5, title: 'Diagnostics' })
})

test('rejects oversized JSON and marks draining readiness', async () => {
  const app = createApp(() => false)
  const large = await app.request('/items', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'x'.repeat(2_000) }),
  })
  assert.equal(large.status, 413)
  assert.equal((await app.request('/readyz')).status, 503)
})
```

## Example · Drain the HTTP server

Replace `src/serve.ts` with this version. Start it, then send SIGTERM. Stop accepting connections, let current requests finish, and use a deadline as a final fallback. For deployed services, remove the instance from load-balancer rotation and close database pools, consumers, and upgraded sockets as part of the same shutdown budget. [Node HTTP server close](https://nodejs.org/api/http.html#serverclosecallback)

```ts
// src/serve.ts
import { serve } from '@hono/node-server'
import { createApp } from './api.ts'
import { readConfig } from './config.ts'

let ready = true
const app = createApp(() => ready)
const server = serve({ ...readConfig(), fetch: app.fetch }, ({ address, port }) => {
  console.info(`Listening on ${address}:${port}`)
})

function shutdown(signal: NodeJS.Signals) {
  if (!ready) return
  ready = false
  console.info(`Draining after ${signal}`)
  const deadline = setTimeout(() => {
    console.error('Shutdown deadline exceeded')
    process.exit(1)
  }, 8_000).unref()

  server.close((error) => {
    clearTimeout(deadline)
    if (error) {
      console.error(error.message)
      process.exitCode = 1
    }
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
```

When a process hits an uncaught exception, let the supervisor replace it. `uncaughtExceptionMonitor` can observe the error without changing Node’s default behavior. Handle expected operational errors at their owner. Avoid a top-level exception handler that catches unknown errors and continues serving in a potentially inconsistent state. [Node.js process errors](https://nodejs.org/api/process.html#event-uncaughtexception)

## Build a small container

This Dockerfile expects the package files and the project’s `src` directory. Run type checking and tests in CI. Copy production dependencies from a build stage, run as a non-root user, and keep local credentials and `.env` files out of the build context. Bind to all interfaces inside the container and control access through the published port and deployment networking. Pin a patch tag or image digest when deployments require exact repeatability. [Official Node image](https://github.com/nodejs/docker-node) · [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/)

```dockerfile
FROM node:26-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY src/ ./src/
USER node
EXPOSE 3000
CMD ["node", "src/serve.ts"]
```

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

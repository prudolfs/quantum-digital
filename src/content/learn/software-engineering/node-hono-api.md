## Choose the HTTP layer

Node’s `node:http` exposes an incoming message and a server response. It is enough for a small protocol adapter. Hono adds routing, middleware, and validation around Web-standard requests and responses. On Node, `@hono/node-server` adapts Hono’s fetch handler to a Node server. Keep the application factory separate from the listener so tests can call `app.request()` directly. Express also remains a valid choice for an existing service. Moving a route from Express to Hono changes how it reads and writes requests and how middleware composes. [Hono Node adapter](https://hono.dev/docs/getting-started/nodejs)

## Design the boundary

Use methods and status codes to express the operation. Return `201` with a `Location` when creating a resource, `404` for a missing resource, and `400` for invalid input. Validate URL parameters and JSON payloads before using them. A cursor needs a deterministic order and a stable tie-breaker. Offset pagination can be fine for short listings. In databases, an indexed cursor can avoid walking an increasingly large offset. Publish an API schema if other teams need a stable contract.

Resource-oriented HTTP APIs fit predictable operations and can use standard HTTP caching semantics. GraphQL lets a client select fields and traverse related records through a typed schema. If you add GraphQL, use a dedicated executor and enforce authorization and query cost limits there. Batch resolver reads to avoid N+1 queries. [GraphQL principles](https://graphql.org/learn/) · [GraphQL demand controls](https://graphql.org/learn/security/)

Middleware can observe a route before and after `await next()`. Use it for request IDs, latency, limits, and headers. Log a route or path and the outcome. Keep credentials, cookies, query secrets, and request bodies out of routine logs. CORS controls which browser origins may read responses. Permission checks still belong to the service. [Hono validation](https://hono.dev/docs/guides/validation) · [Hono CORS](https://hono.dev/docs/middleware/builtin/cors)

<!-- learn:experiment node-hono-api -->

## Example · Validate and page a catalog

Save both files. Run `node src/serve.ts` and go to `http://127.0.0.1:3000/items?limit=2`. Follow `nextCursor` with `?after=2&limit=2`. The catalog is in memory, and each server start gets a new copy. [Hono body limits](https://hono.dev/docs/middleware/builtin/body-limit)

```ts
// src/api.ts
import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { HTTPException } from 'hono/http-exception'
import { secureHeaders } from 'hono/secure-headers'
import { z } from 'zod'

const paging = z.object({
  after: z.coerce.number().int().min(0).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
})
const itemInput = z.object({ title: z.string().trim().min(1).max(120) })

export function createApp(isReady = () => true) {
  const app = new Hono<{ Variables: { requestId: string } }>()
  const items = ['Streams', 'Workers', 'Hono', 'SQLite'].map((title, offset) => ({
    id: offset + 1,
    title,
  }))

  app.use('*', async (c, next) => {
    const id = crypto.randomUUID()
    const started = performance.now()
    c.set('requestId', id)
    c.header('X-Request-Id', id)
    await next()
    console.info(JSON.stringify({
      requestId: id, method: c.req.method, path: c.req.path,
      status: c.res.status, durationMs: Math.round(performance.now() - started),
    }))
  })
  app.use('*', secureHeaders())
  app.use('/items/*', cors({
    origin: 'http://localhost:5173',
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['Content-Type'],
  }))

  app.get('/readyz', (c) => {
    const ready = isReady()
    return c.json({ ready }, ready ? 200 : 503)
  })

  app.get('/items', zValidator('query', paging, (result, c) => {
    if (!result.success) return c.json({ error: 'Invalid page parameters' }, 400)
  }), (c) => {
    const { after = 0, limit = 2 } = c.req.valid('query')
    const page = items.filter((item) => item.id > after).slice(0, limit + 1)
    const data = page.slice(0, limit)
    return c.json({ data, nextCursor: page.length > limit ? data.at(-1)?.id ?? null : null })
  })

  app.get('/items/:id', (c) => {
    const id = z.coerce.number().int().positive().safeParse(c.req.param('id'))
    if (!id.success) return c.json({ error: 'Invalid item ID' }, 400)
    const item = items.find((entry) => entry.id === id.data)
    return item ? c.json(item) : c.json({ error: 'Item not found' }, 404)
  })

  app.post('/items',
    bodyLimit({ maxSize: 1024, onError: (c) => c.json({ error: 'Body too large' }, 413) }),
    async (c, next) => {
      const mediaType = c.req.header('content-type')?.split(';')[0]?.trim().toLowerCase()
      if (mediaType !== 'application/json') return c.json({ error: 'Expected application/json' }, 415)
      await next()
    },
    zValidator('json', itemInput, (result, c) => {
      if (!result.success) return c.json({ error: 'Invalid title' }, 400)
    }),
    (c) => {
      const item = { id: items.length + 1, title: c.req.valid('json').title }
      items.push(item)
      c.header('Location', `/items/${item.id}`)
      return c.json(item, 201)
    },
  )

  app.notFound((c) => c.json({ error: 'Route not found' }, 404))
  app.onError((error, c) => {
    if (error instanceof HTTPException && error.status === 400) {
      return c.json({ error: 'Malformed request' }, 400)
    }
    console.error({ requestId: c.get('requestId'), error: error.name })
    return c.json({ error: 'Internal server error' }, 500)
  })
  return app
}
```

```ts
// src/serve.ts
import { serve } from '@hono/node-server'
import { createApp } from './api.ts'
import { readConfig } from './config.ts'

const app = createApp()
serve({ ...readConfig(), fetch: app.fetch }, ({ address, port }) => {
  console.info(`Listening on ${address}:${port}`)
})
```

## Related lessons

- [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) to get the shared configuration module used by the server.
- [Build and validate a FastAPI API](/learn/software-engineering/fastapi-service-boundaries) to compare how each framework validates a paginated catalog.

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

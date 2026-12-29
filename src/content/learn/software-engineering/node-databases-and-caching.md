## Query shape, transactions, and pools

Bind values through query parameters. If an identifier must vary, choose it from a fixed set of application-defined identifiers. Use transactions for writes that must succeed together, and enforce invariants with database constraints when possible. Keep transactions short. With a remote SQL database, acquire connections through a bounded pool sized across all replicas. Measure pool wait, query latency, and lock contention independently. Fix N+1 queries with an explicit join or batch, and use `EXPLAIN` on representative data. `EXPLAIN ANALYZE` actually executes the statement. [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

An ORM or query builder can help with migrations and typed queries. Inspect the SQL it generates and the number of requests it sends. In Node 26, `node:sqlite` is a release candidate and its `Database` API is synchronous. It is convenient for local exercises and bounded work. For a busy server, consider an asynchronous database driver or isolate sustained synchronous work from the request loop. [Node.js SQLite](https://nodejs.org/api/sqlite.html)

<!-- learn:experiment node-databases-and-caching -->

## Example · Keep related writes atomic

Save as `src/catalog-db.ts` and run `node src/catalog-db.ts`. The two inserts commit together. Try a duplicate slug in the batch and observe that the database rejects and rolls back both inserts. The type assertion bridges the gap between Node 26’s `Database` export and the current Node types, which still name it `DatabaseSync`.

<!-- learn:experiment atomic-write -->

```ts
// src/catalog-db.ts
import * as sqlite from 'node:sqlite'

const { Database } = sqlite as typeof sqlite & { Database: typeof sqlite.DatabaseSync }
const db = new Database(':memory:')

try {
  db.exec(`
    CREATE TABLE articles (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL
    ) STRICT
  `)
  const insert = db.prepare('INSERT INTO articles (slug, title) VALUES (?, ?)')
  db.exec('BEGIN')
  try {
    insert.run('streams', 'Using streams')
    insert.run('workers', 'Running workers')
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  const find = db.prepare('SELECT slug, title FROM articles WHERE slug = ?')
  console.log(find.get('workers'))
} finally {
  db.close()
}
```

## Example · Cache a derived result in Redis

Cache-aside reads from the cache before going to the source of truth. Use a TTL and invalidate after committed writes. Namespace keys by tenant and any input that changes the response. Define how you handle stale data, cache outages, expired-key bursts, and double fetches on a miss. Redis also supports data structures and coordination patterns. Memcached is a simpler ephemeral key-value cache. Keep a shared Redis client for the service and close it during shutdown. [Node Redis client guide](https://redis.io/docs/latest/develop/clients/nodejs/)

Install `redis` and use a local development Redis server. Set `REDIS_URL` if it is listening elsewhere. Run `node src/redis-cache.ts` twice within `30` seconds to see the miss and hit.

```ts
// src/redis-cache.ts
import { createClient } from 'redis'
import { z } from 'zod'

const summary = z.object({ topics: z.number().int().nonnegative() })
const cache = createClient({
  url: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
  socket: { connectTimeout: 2_000, reconnectStrategy: false },
})
cache.on('error', (error) => console.error('Redis connection error', error.name))

function decode(raw: string | null) {
  if (raw === null) return undefined
  try {
    const parsed = summary.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : undefined
  } catch {
    return undefined
  }
}

await cache.connect()
try {
  const key = 'node-book:catalog-summary:v1'
  const cached = decode(await cache.get(key))
  if (cached) {
    console.log({ source: 'cache', ...cached })
  } else {
    const current = { topics: 4 } // Normally a database query.
    await cache.set(key, JSON.stringify(current), { expiration: { type: 'EX', value: 30 } })
    console.log({ source: 'fixture', ...current })
  }
} finally {
  await cache.close()
}
```

## Related lessons

- [Database transactions and caching](/learn/software-engineering/python-database-and-caching) to compare the SQLite rollback example with a SQLAlchemy transaction.

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

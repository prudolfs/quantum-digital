## Node.js and the browser

Node.js runs JavaScript with V8 and uses libuv for its event loop and platform I/O support. It provides APIs for files, sockets, and processes, alongside Web APIs such as `fetch`, `AbortController`, and `URL`. Browser APIs such as the DOM are supplied by the browser. Node usually runs JS callbacks on one event-loop thread per isolate. The OS handles much network I/O, and libuv’s worker pool handles work such as many file operations and some DNS and cryptographic APIs. [Node.js event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)

<!-- learn:experiment node-runtime-and-modules -->

## Modules and dependencies

Use ESM imports and exports in projects with `"type": "module"`. CommonJS uses `require` and `module.exports`. On current Node, `require` can load a synchronous ESM graph. Use dynamic `import()` for a graph with top-level `await`. Extensions such as `.cjs` and `.mjs` make the choice explicit when a package mixes module formats. Prefer `node:` specifiers for built-ins. Resolve files relative to the application or the module deliberately. `process.cwd()` follows the shell, while `new URL('./file', import.meta.url)` follows the module. [Node.js modules](https://nodejs.org/api/modules.html) · [Node.js ESM](https://nodejs.org/api/esm.html)

npm, pnpm, and Yarn resolve dependencies with their own lockfile formats and workflows. Choose a package manager for the project, commit its lockfile, and use its frozen installation in CI. With npm, `npm ci` checks the existing lockfile and installs from it. Keep runtime dependencies separate from test and build tools.

## Example · Validate configuration at startup

Node 26 can read a dotenv-style file using `--env-file`. Real environment variables take precedence. Parse and validate configuration once at startup, and pass the result to the service. Use local files for development configuration and deployment-provided secrets for production. The example prints only the listening address. [Node.js environment files](https://nodejs.org/api/cli.html#--env-filefile)

```ts
// src/config.ts
import { z } from 'zod'

const settings = z.object({
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  PORT: z.string().regex(/^\d+$/).transform(Number)
    .pipe(z.number().int().min(0).max(65_535)).default(3000),
})

export function readConfig(environment: NodeJS.ProcessEnv = process.env) {
  const result = settings.safeParse(environment)
  if (!result.success) {
    const keys = result.error.issues.map((issue) => issue.path.join('.'))
    throw new Error(`Invalid configuration for ${keys.join(', ')}`)
  }
  return { hostname: result.data.HOST, port: result.data.PORT }
}

if (import.meta.main) {
  console.log(readConfig())
}
```

Put `PORT=3100` in a scratch `.env` file and run `node --env-file=.env src/config.ts`. Try an invalid port. Port zero requests an available port and is useful for socket tests. Never commit secrets loaded by a development file.

## Run the examples

Install Node.js 26. The examples were checked with Node.js 26.15.1 and Hono 5.0.6. Create a scratch project and set its module type to ESM. Install the packages you need for the lessons you want to run. The web examples bind to loopback by default. [Node.js TypeScript support](https://nodejs.org/api/typescript.html)

```sh
mkdir node-lab
cd node-lab
npm init -y
npm pkg set type=module
npm install hono@5 @hono/node-server@2 @hono/zod-validator zod@4
npm install -D typescript @types/node@26
mkdir src
```

Save the following as `tsconfig.json`. Copy the example files to their indicated paths. Run `npx tsc` for static checks. Node runs these TypeScript files directly by stripping erasable types. It does not type-check them or apply `tsconfig.json` path aliases at runtime. Use explicit extensions and `import type` for type-only imports. [Node.js type stripping](https://nodejs.org/api/typescript.html#type-stripping)

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts", "test/**/*.ts"]
}
```

[The Hono application](/learn/software-engineering/node-hono-api) starts the service. [The deployment lesson](/learn/software-engineering/node-testing-and-deployment) adds its tests and replaces its server entry point with a draining version. The [caching](/learn/software-engineering/node-databases-and-caching) and [real-time](/learn/software-engineering/node-realtime) lessons list their optional Redis and WebSocket dependencies separately.

## Identify the caller and authorize the action

Authentication establishes an identity. Authorization checks whether that identity can act on the specific resource. Use an established identity provider or session library, and enforce authorization in the server’s read and write paths. For OIDC or a signed bearer token, use an established verification library configured with the expected issuer, audience, algorithms, and expiry rules. For cookie sessions, use secure cookie attributes and add CSRF protection for state-changing requests. TLS protects transport. CORS headers and client-side route guards do not enforce server authorization. [OWASP REST security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)

<!-- learn:experiment node-service-security -->

## Bound requests and uploads

Place coarse body and connection limits at the edge and enforce application-level limits before parsing. For public or costly endpoints, use rate limits keyed to a trusted identity or proxy-derived address and share counters across replicas. Return `429` with retry guidance when the policy permits it. Use parameterized query values when accessing the database. Keep dependencies supported and separate public error messages from internal logs.

For a small multipart upload, limit the body before invoking a buffering parser. For large objects, stream to storage or issue short-lived scoped upload URLs and verify the resulting object. Generate storage keys, validate allowed file types and sizes, and store uploads outside executable or publicly served paths unless intentionally published. Treat filenames and declared content types as client input. [Hono body-limit middleware](https://hono.dev/docs/middleware/builtin/body-limit) · [OWASP file uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

<!-- learn:experiment upload-budget -->

## Example · Store and verify a password hash

OWASP prefers Argon2id and provides scrypt settings for deployments using scrypt. This example uses Node’s asynchronous scrypt API with a random salt and an OWASP-listed parameter set. Save as `src/password.ts` and run `node src/password.ts`. It demonstrates a local hash round trip with dummy input. A complete login flow also needs rate limiting, account-recovery rules, and session management. Version stored records so that an application can migrate parameters later. [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [Node.js scrypt API](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback)

```ts
// src/password.ts
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const version = 'scrypt-v1'
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, key) => {
      if (error) reject(error)
      else resolve(key)
    })
  })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await derive(password, salt)
  return [version, salt.toString('hex'), key.toString('hex')].join(':')
}

export async function verifyPassword(password: string, record: string) {
  const parts = record.split(':')
  const [storedVersion, salt, key] = parts
  if (parts.length !== 3 || storedVersion !== version || !salt || !key) return false
  if (salt.length !== 32 || key.length !== 128 || /[^0-9a-f]/.test(salt + key)) return false
  const calculated = await derive(password, Buffer.from(salt, 'hex'))
  return timingSafeEqual(calculated, Buffer.from(key, 'hex'))
}

if (import.meta.main) {
  const password = 'dummy input for the storage example'
  const record = await hashPassword(password)
  console.log({ matches: await verifyPassword(password, record), rejects: !await verifyPassword('wrong', record) })
}
```

## Example setup

Use the practice project from [The runtime, modules, and configuration](/learn/software-engineering/node-runtime-and-modules) and follow the file and dependency instructions in this lesson.

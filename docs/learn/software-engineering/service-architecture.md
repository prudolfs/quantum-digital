# Service architecture with Node.js, Bun and FastAPI

**Learning objective** — Keep request handling, application rules and external dependencies distinct enough to test the same use case under ordinary and partial failures.

## Put a use case behind the request

Imagine a future bulk lesson importer. Its HTTP handler parses input, calls the import operation and translates the result to a response. The import operation checks that lesson identifiers are valid for their subject, detects duplicates and coordinates the write. Storage and job-queue details belong behind the operations the importer uses. A command-line importer can then call the same use case.

Node.js and Bun examples can use the same TypeScript business rules. Keep runtime-specific file, stream and process APIs close to the code that uses them. In a Python/FastAPI example, a Pydantic request model can parse the input at the HTTP boundary, a service function can own the import, and application lifespan can own resources such as a connection pool. Use request-scoped dependencies where a resource's lifetime is tied to one request.

## Model failures at the operation boundary

A large import can read and validate one batch at a time. Backpressure lets a slow storage adapter determine how quickly the reader advances. Bound the total time spent on dependency calls and retries. When the client disconnects, cancel request-scoped work and release its resources. If an import must finish after disconnect or restart, accept it as a durable job and return an identifier clients can use to check progress.

For an import that writes in batches, choose whether the whole import is atomic or whether progress is durable by batch. The second design needs a stable identifier and a way to resume completed work. If the response is lost after a successful write, repeating the same operation should return or reconstruct its result without adding duplicate lessons.

## Exercise

Design an import of 1,000 records. Compare a synchronous response with a job that reports progress. Simulate a slow destination, an invalid record in the final batch and a lost acknowledgement after a write. For each case, write down what the caller sees, what is stored, and whether a retry continues or repeats the work.

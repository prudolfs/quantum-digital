## Trace the critical path

Record timings for admission, retrieval, model time to first output, generation, and tools. Add model and pipeline versions, usage, cache status, and typed stop reasons. Track p50 and p95 latency, queue depth, throttling, and spend per successful task. Add sampled checks for citation support, tool denials, abstention, and user outcomes. Keep high-cardinality values such as request IDs in traces and use bounded dimensions for metric labels. Pin the OpenTelemetry GenAI convention version your instrumentation emits. [OpenTelemetry GenAI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai)

Allowlist telemetry fields and use aggregate counts, versions, and safe identifiers by default. Review tracing at every boundary, including automatic SDK capture. Treat prompts, tool arguments, outputs, embeddings, caches, and checkpoints according to the sensitivity of the source data. Minimize data before transmission and verify provider retention, training, and residency terms for the actual deployment. Define deletion behavior across the primary store and derived indexes, caches, and logs.

## Release model changes as application changes

Run the offline suite on changes to models, prompts, schemas, retrieval, and tools. Compare with the deployed baseline on quality, latency, cost, and policy outcomes. Roll out a small canary and monitor the same slices online. Shadow requests only where data policy permits, and suppress side effects on the shadow path. Keep a rollback target for each model, prompt, and index bundle, with checkpoint and schema compatibility accounted for.

Define what happens when dependencies fail. A circuit breaker can protect capacity while recovery is underway. Use the evaluated degraded path and surface outcome states to callers. When investigating a regression, connect the release version to the failing stage and add a sanitized case to the evaluation set.

<!-- learn:experiment ai-operations -->

## Related lessons

- See a framework-specific trace payload that allowlists fields. [Observability and deployment](/learn/software-engineering/langchain-observability-and-deployment)

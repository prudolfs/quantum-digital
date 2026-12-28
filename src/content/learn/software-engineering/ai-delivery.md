## Cache at the narrowest useful layer

| Layer | What identifies a reusable result |
| --- | --- |
| Embedding | Normalized input, encoder revision and role, preprocessing version, and data scope |
| Retrieval | Query, search settings, index revision, and current access scope |
| Complete response | All effective inputs, model and generation settings, prompt, schema, tool outputs or their versions, knowledge revision, and current access scope |
| Provider prompt prefix | Matching prefix and the provider's cache rules |

Reauthorize before returning a hit. For user-specific data, scope results to the principal and a current permission revision. Set a TTL and invalidate on document deletion, permission changes, and dependency updates. Treat cached payloads and keys as sensitive data. Cache tool reads only when their semantics permit it, and use durable idempotency records for writes. [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

## Stream with an explicit completion contract

Streaming can improve time to first useful output. Measure that separately from total time. Forward display text or progress as provisional events. Wait for a complete tool call or final structured response, then validate it before use. Emit an explicit terminal outcome and distinguish completion from interruption. If output requires citations or screening, buffer until the relevant content has cleared those checks. Propagate disconnects and apply backpressure so slow consumers cannot grow an unbounded buffer. [Claude streaming events](https://platform.claude.com/docs/en/build-with-claude/streaming)

## Choose a degraded path in advance

If dense retrieval fails, an evaluated lexical-only path may still answer exact-identifier questions. If retrieval is down entirely, return unavailable or an authorized cached result with its age. If a streamed call breaks after emitting partial output, report the interruption before asking the client to retry. Check capabilities and quality before enabling a fallback model. Preserve distinct states for completed, partial, stale, unavailable, and insufficient evidence so clients can act on them.

<!-- learn:experiment ai-delivery -->

## Example · Identify a scoped cache entry

Save as `app/delivery.py`. The key covers the fixed documentation flow in this lab. In production, the authorization service supplies the current ACL revision and the response version changes whenever an effective pipeline dependency changes.

```python
# app/delivery.py
from dataclasses import dataclass


@dataclass(frozen=True)
class CacheScope:
    tenant: str
    principal: str
    acl_revision: str


@dataclass(frozen=True)
class ResponseKey:
    scope: CacheScope
    pipeline_version: str
    index_revision: str
    question: str
```

## Related lessons

- See how a framework implementation reports completion and errors to clients. [Streaming an agent through FastAPI](/learn/software-engineering/langchain-streaming-and-serving)

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

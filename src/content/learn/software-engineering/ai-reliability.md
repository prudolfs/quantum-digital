## Limit admission and execution

Reuse async provider clients and their connection pools. Limit workers and queue size. Count queue time against the caller's deadline, and shed excess work when waiting would exhaust it. Enforce request and token quotas independently of concurrency. Reserve for estimated usage before dispatch and reconcile with actual usage. Batch only where the provider supports it and the extra wait fits the latency target. [Python asyncio tasks and cancellation](https://docs.python.org/3/library/asyncio-task.html)

Retry classified transient errors on operations that are safe to repeat. Use a request-wide deadline, per-attempt timeouts, capped exponential backoff, and jitter. Honor `Retry-After` within the remaining budget. HTTP permits a delay in seconds or an HTTP date, so normalize the header in the adapter. Keep retries at one layer to avoid multiplying attempts through the SDK, application, and gateway. Propagate cancellation and surface permanent errors such as invalid input or permissions. [HTTP Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)

<!-- learn:experiment ai-reliability -->

## Example · Run a finite batch with a fixed worker pool

Save as `app/reliability.py` and run `uv run python -m app.reliability`. Workers consume one synchronous input iterator in the event loop, with no await between fetching an item and claiming it. The batch deadline includes queued work and retry delays. It fails as a group when a permanent failure escapes a worker. For a live service, use a bounded admission queue and track deadlines per request.

<!-- learn:experiment batch-admission -->

```python
# app/reliability.py
import asyncio
import random
from collections.abc import Awaitable, Callable, Iterable
from functools import partial


class RetryableProviderError(Exception):
    def __init__(self, *, retry_after: float | None = None) -> None:
        super().__init__("transient provider failure")
        self.retry_after = retry_after


async def retry[T](operation: Callable[[], Awaitable[T]]) -> T:
    for attempt in range(3):
        try:
            async with asyncio.timeout(2):
                return await operation()
        except (RetryableProviderError, TimeoutError) as error:
            if attempt == 2:
                raise
            delay = random.uniform(0, min(1.0, 0.1 * 2**attempt))
            if (
                isinstance(error, RetryableProviderError)
                and error.retry_after is not None
            ):
                delay = max(delay, error.retry_after)
            await asyncio.sleep(delay)
    raise AssertionError("each attempt returns, retries, or raises")


async def run_batch[T, R](
    items: Iterable[T],
    operation: Callable[[T], Awaitable[R]],
    *,
    workers: int,
    deadline: float,
) -> list[R]:
    if workers < 1:
        raise ValueError("workers must be positive")
    pending = iter(enumerate(items))
    results: dict[int, R] = {}

    async def consume() -> None:
        for index, item in pending:
            results[index] = await retry(partial(operation, item))

    async with asyncio.timeout(deadline), asyncio.TaskGroup() as group:
        for _ in range(workers):
            group.create_task(consume())
    return [results[index] for index in range(len(results))]


async def fixture(value: str) -> str:
    await asyncio.sleep(0.01)
    return value.upper()


if __name__ == "__main__":
    print(
        asyncio.run(
            run_batch(["cursor", "error", "limit"], fixture, workers=2, deadline=3)
        )
    )
```

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

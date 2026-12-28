## Choose the concurrency model

An asyncio event loop schedules coroutines cooperatively. A coroutine gives other work a chance to run when it awaits an operation that suspends. Marking a function `async def` leaves synchronous file reads, blocking SDK calls, and CPU-heavy loops as blocking work. In FastAPI, a regular `def` route or dependency runs in a thread pool. Calling a regular helper from an `async def` route runs it inline. Use an asynchronous library for I/O, or move suitable blocking I/O to a thread with `asyncio.to_thread`. [Async programming in FastAPI](https://fastapi.tiangolo.com/async/) · [Coroutines and tasks](https://docs.python.org/3/library/asyncio-task.html)

Use processes for sustained Python CPU work when avoiding contention on a GIL-enabled build. An interpreter pool also has separate interpreters with isolated state and serialization costs. A free-threaded build can run Python threads in parallel when the application and extensions support it. Synchronize shared state explicitly, measure workload-specific performance, and limit how much work gets queued. [Python executor APIs](https://docs.python.org/3/library/concurrent.futures.html) · [Free-threaded Python](https://docs.python.org/3/howto/free-threading-python.html)

## Bound the task lifetime

Use a `TaskGroup` for sibling work whose lifetimes should end together. A failure other than cancellation cancels unfinished siblings and propagates an exception group when the group exits. Use `asyncio.timeout` for an overall deadline. Let cancellation propagate after cleanup in `finally`. Cancelling a coroutine waiting for a worker thread does not forcibly stop that thread. Bound downstream concurrency with a semaphore or pool, and avoid creating an unbounded collection of waiting tasks. Set individual connect, read, write, and pool timeouts on HTTP clients. [Python task cancellation and timeouts](https://docs.python.org/3/library/asyncio-task.html) · [HTTPX2 timeouts](https://pydantic.dev/docs/httpx2/advanced/timeouts/)

<!-- learn:experiment python-async-and-concurrency -->

## Example · Fetch two independent resources

Save as `app/fanout.py` and run `uv run python -m app.fanout`. A mock HTTP transport makes the example run without a network. Try shortening the total deadline so the slower request is cancelled.

```python
# app/fanout.py
import asyncio

import httpx2
from pydantic import BaseModel


class Count(BaseModel):
    value: int


async def get_count(client: httpx2.AsyncClient, path: str) -> int:
    response = await client.get(path)
    response.raise_for_status()
    return Count.model_validate_json(response.content).value


async def dashboard(
    client: httpx2.AsyncClient, deadline: float = 1.0
) -> dict[str, int]:
    async with asyncio.timeout(deadline):
        async with asyncio.TaskGroup() as group:
            catalog = group.create_task(get_count(client, "/catalog"))
            orders = group.create_task(get_count(client, "/orders"))
    return {"catalog": catalog.result(), "orders": orders.result()}


async def fixture(request: httpx2.Request) -> httpx2.Response:
    await asyncio.sleep(0.06 if request.url.path == "/catalog" else 0.12)
    return httpx2.Response(
        200, json={"value": 4 if request.url.path == "/catalog" else 2}
    )


async def main() -> None:
    async with httpx2.AsyncClient(
        base_url="https://fixtures.example",
        transport=httpx2.MockTransport(fixture),
        timeout=httpx2.Timeout(0.5, connect=0.2),
    ) as client:
        print(await dashboard(client))


if __name__ == "__main__":
    asyncio.run(main())
```

## Related lessons

- [Async work, files, and streams](/learn/software-engineering/node-streams-and-backpressure) to compare task cancellation with AbortSignal and bounded stream work.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

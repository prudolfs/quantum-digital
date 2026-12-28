## Budget overload and failures

Set concurrency limits alongside pool limits and request deadlines. A queue needs a size bound and a policy for full capacity. Retry only transient failures on safe reads or writes made idempotent by contract. Use an overall budget, capped attempts, exponential backoff, and jitter. Handle `Retry-After` where the service provides it. A circuit breaker can give an unhealthy dependency time to recover. A transactional outbox records events alongside committed data. Consumers still need stable IDs and deduplication to handle redelivery.

## Observe the right layer

Measure traffic, error rates, latency percentiles, event-loop lag, and database pool wait. Use traces to identify time outside your process. On Python 3.15, `profiling.tracing` is the deterministic profiler underlying `cProfile`, and `profiling.sampling` can sample a running process where platform permissions permit. Use `tracemalloc` for Python allocation snapshots and inspect process RSS separately for native memory. [Python tracing profiler](https://docs.python.org/3/library/profiling.tracing.html) · [Python sampling profiler](https://docs.python.org/3/library/profiling.sampling.html) · [OpenTelemetry Python](https://opentelemetry.io/docs/languages/python/)

Run `uv run python -m profiling.tracing -o fanout.prof -m app.fanout` to profile the short program from [async and concurrency](/learn/software-engineering/python-async-and-concurrency). Open it with `uv run python -m pstats fanout.prof` and sort by cumulative time. Most elapsed time in that fixture comes from sleeping, so this is a demonstration of the tool.

## Run and drain workers

Keep one worker for the in-memory catalog. With shared durable storage, increase workers or service replicas after measuring CPU, memory, and downstream connections. Each worker runs its own lifespan and gets its own pools. During deployment, take the instance out of rotation, then allow Uvicorn to finish in-flight work within its shutdown budget. Close workers, HTTP clients, and pools as part of lifespan cleanup. Trust forwarded client and scheme headers only from the actual reverse proxy. [Uvicorn settings](https://uvicorn.dev/settings/)

```sh
uv run --locked uvicorn app.service:app --host 127.0.0.1 --port 8000 \
  --limit-concurrency 100 --timeout-graceful-shutdown 10
```

<!-- learn:experiment python-deployment -->

## Example · Build a locked, non-root image

Use the scratch project’s `pyproject.toml`, `uv.lock`, and `app/` directory. Put `.env`, `.venv`, test artifacts, and secrets in `.dockerignore` as appropriate. The dependency stage uses the lock and the runtime image uses the same Python base and virtual-environment path. Give the deployed process a termination grace period longer than its drain budget. [uv Docker guide](https://docs.astral.sh/uv/guides/integration/docker/) · [Official Python image](https://hub.docker.com/_/python)

```dockerfile
FROM python:3.15.3-slim AS dependencies
COPY --from=ghcr.io/astral-sh/uv:0.13.5 /uv /usr/local/bin/uv
ENV UV_PYTHON_DOWNLOADS=0 UV_LINK_MODE=copy
WORKDIR /service
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

FROM python:3.15.3-slim
WORKDIR /service
ENV PATH="/service/.venv/bin:${PATH}" PYTHONDONTWRITEBYTECODE=1
COPY --from=dependencies /service/.venv /service/.venv
COPY app/ ./app/
USER 10001:10001
EXPOSE 8000
CMD ["uvicorn", "app.service:app", "--host", "0.0.0.0", "--port", "8000", "--timeout-graceful-shutdown", "10"]
```

## Related lessons

- [Async Python and concurrency](/learn/software-engineering/python-async-and-concurrency) to get the fan-out fixture used for profiling.
- [Dependencies, middleware, and lifespan](/learn/software-engineering/python-dependencies-and-lifespan) to get the service entry point used by the container.
- [Reliability, diagnostics, and performance](/learn/software-engineering/node-reliability-and-performance) to compare bounded retries and cancellation in the TypeScript example.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

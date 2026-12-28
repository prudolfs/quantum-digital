## Give each resource an owner

Use lifespan for resources that live as long as each application process, such as a connection pool or HTTP client. An async context manager initializes them before serving requests and closes them on shutdown. Each worker gets its own lifespan. Use a dependency with `yield` for request-level resources such as a session. The default `scope="request"` runs cleanup after the response. `scope="function"` cleans up before sending the response. Use request scope if a streaming body still reads from the resource, or restructure the stream so it owns the resource itself. [FastAPI lifespan](https://fastapi.tiangolo.com/advanced/events/) · [Dependency cleanup scopes](https://fastapi.tiangolo.com/advanced/advanced-dependencies/#dependencies-with-yield-and-scope)

Use middleware for cross-cutting work such as timing and correlation IDs. Time the entire stream separately if the duration of a streaming body matters. Error handlers cover application failures, and expected HTTP errors can retain their status. Centralize mappings from domain exceptions to public responses as the service grows. Log enough context to diagnose the request and leave credentials and raw payloads out of routine logs. [FastAPI error handling](https://fastapi.tiangolo.com/tutorial/handling-errors/)

<!-- learn:experiment python-dependencies-and-lifespan -->

## Example · Assemble the service

Save as `app/service.py`. It reuses `app/settings.py` from the [project setup](/learn/software-engineering/python-python-and-uv) and the [catalog router](/learn/software-engineering/fastapi-service-boundaries). Run `uv run uvicorn app.service:app --log-level info`. Check `/readyz` and `/status`. Use the response request ID to match a request to its log line.

```python
# app/service.py
import logging
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from time import perf_counter
from typing import Annotated, cast
from uuid import uuid4

import httpx2
from fastapi import Depends, FastAPI, Request, Response
from fastapi.responses import JSONResponse

from app.catalog import Catalog, router
from app.settings import Settings

logger = logging.getLogger("uvicorn.error")


def get_http(request: Request) -> httpx2.AsyncClient:
    return cast(httpx2.AsyncClient, request.app.state.http)


HttpDep = Annotated[httpx2.AsyncClient, Depends(get_http)]


def create_app(settings: Settings | None = None) -> FastAPI:
    config = settings or Settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.catalog = Catalog()
        async with httpx2.AsyncClient(
            timeout=config.request_timeout,
            limits=httpx2.Limits(max_connections=40, max_keepalive_connections=10),
        ) as client:
            app.state.http = client
            app.state.ready = True
            try:
                yield
            finally:
                app.state.ready = False

    application = FastAPI(title=config.service_name, lifespan=lifespan)
    application.include_router(router)

    @application.middleware("http")
    async def request_info(
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        started = perf_counter()
        request_id = str(uuid4())
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        route = getattr(request.scope.get("route"), "path", "<unmatched>")
        logger.info(
            "request id=%s method=%s route=%s status=%s response_start_ms=%.1f",
            request_id,
            request.method,
            route,
            response.status_code,
            (perf_counter() - started) * 1_000,
        )
        return response

    @application.exception_handler(Exception)
    async def unexpected_error(request: Request, error: Exception) -> JSONResponse:
        request_id = getattr(request.state, "request_id", "-")
        logger.error("request failed id=%s kind=%s", request_id, type(error).__name__)
        return JSONResponse(
            {"detail": "Internal server error"},
            status_code=500,
            headers={"X-Request-ID": request_id},
        )

    @application.get("/readyz")
    async def readiness(request: Request) -> JSONResponse:
        ready = bool(getattr(request.app.state, "ready", False))
        return JSONResponse({"ready": ready}, status_code=200 if ready else 503)

    @application.get("/status")
    async def status(client: HttpDep) -> dict[str, bool]:
        return {"http_client_open": not client.is_closed}

    return application


app = create_app()
```

## Related lessons

- [Build and validate a FastAPI API](/learn/software-engineering/fastapi-service-boundaries) to get the catalog router this service imports.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

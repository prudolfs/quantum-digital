## Test the boundary you care about

Use pytest for pure functions and model validation, in-process ASGI tests for routes, and live server checks for real networking, stream cancellation, and shutdown. Test status codes, the public response shape, and state changes. Use `TestClient` as a context manager so startup and shutdown run. Current Starlette TestClient uses HTTPX2. For async tests that use an ASGI transport directly, arrange lifespan separately when the application depends on it. [Starlette TestClient](https://starlette.dev/testclient/) · [FastAPI async tests](https://fastapi.tiangolo.com/advanced/async-tests/)

Override a dependency with a fake or a test-scoped resource. Scope overrides to one application instance or restore them in teardown. A disposable database is useful for migrations or driver behavior that a fake cannot exercise. Keep routine tests offline and use dedicated network integration tests for transport behavior. [pytest fixtures](https://docs.pytest.org/en/stable/how-to/fixtures.html)

<!-- learn:experiment python-testing -->

## Example · Test CRUD, validation, and dependency overrides

Save as `tests/test_catalog.py` and run `uv run python -m pytest -q`. This form of invocation places the scratch project on the import path. The tests use the [application factory](/learn/software-engineering/python-dependencies-and-lifespan) and the [catalog](/learn/software-engineering/fastapi-service-boundaries). The settings fixture constructs trusted test settings without reading local environment variables or a dotenv file.

```python
# tests/test_catalog.py
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.catalog import Catalog, ItemInput, get_catalog
from app.service import create_app
from app.settings import Settings


@pytest.fixture
def settings() -> Settings:
    return Settings.model_construct(environment="testing")


@pytest.fixture
def client(settings: Settings) -> Iterator[TestClient]:
    app = create_app(settings)
    with TestClient(app) as session:
        yield session


def test_crud(client: TestClient) -> None:
    created = client.post("/items", json={"name": "  Keyboard  ", "stock": 2})
    assert created.status_code == 201
    assert created.headers["Location"] == "/items/1"
    assert created.json() == {"id": 1, "name": "Keyboard", "stock": 2}

    assert client.get("/items/1").json() == created.json()
    replaced = client.put("/items/1", json={"name": "Keyboard", "stock": 3})
    assert replaced.json()["stock"] == 3
    assert client.delete("/items/1").status_code == 204
    assert client.get("/items/1").status_code == 404


def test_invalid_input(client: TestClient) -> None:
    assert (
        client.post("/items", json={"name": "Cable", "stock": "3"}).status_code == 422
    )
    assert client.post("/items", json={"name": " ", "stock": 3}).status_code == 422
    assert client.get("/items?limit=0").status_code == 422


def test_store_override(settings: Settings) -> None:
    app = create_app(settings)
    store = Catalog()
    store.add(ItemInput(name="Cable A", stock=2))
    store.add(ItemInput(name="Mouse", stock=1))
    store.add(ItemInput(name="Cable B", stock=3))
    app.dependency_overrides[get_catalog] = lambda: store

    with TestClient(app) as client:
        first = client.get("/items", params={"q": "cable", "limit": 1})
        assert first.headers["X-Request-ID"]
        assert first.json() == {
            "items": [{"id": 1, "name": "Cable A", "stock": 2}],
            "next_after": 1,
        }
        second = client.get("/items", params={"q": "cable", "after": 1, "limit": 1})
        assert second.json() == {
            "items": [{"id": 3, "name": "Cable B", "stock": 3}],
            "next_after": None,
        }


def test_lifespan_closes_http_client(settings: Settings) -> None:
    app = create_app(settings)
    with TestClient(app) as client:
        assert client.get("/readyz").json() == {"ready": True}
        assert client.get("/status").json() == {"http_client_open": True}
    assert app.state.http.is_closed
    assert not app.state.ready
```

Run `uv run ruff check` to catch common issues. Use `uv run ruff format --check` in CI when the project adopts Ruff’s formatter. For larger projects, group routes, models, logic, and persistence by feature, and keep app construction and deployment settings separate from individual routes. [Ruff configuration](https://docs.astral.sh/ruff/configuration/)

## Related lessons

- [Dependencies, middleware, and lifespan](/learn/software-engineering/python-dependencies-and-lifespan) to get the application factory used by the tests.
- [Build and validate a FastAPI API](/learn/software-engineering/fastapi-service-boundaries) to get the catalog routes covered by the tests.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

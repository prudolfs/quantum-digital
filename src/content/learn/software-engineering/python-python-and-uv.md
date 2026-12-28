## Choose a Python environment

CPython is the reference Python interpreter. Python 3.15 enables UTF-8 mode by default. Specify the encoding explicitly when ingesting files with a defined format. A normal CPython build still has a global interpreter lock. Free-threaded builds are available, and some extension modules may re-enable the lock when imported. Test that build and its dependencies before treating its threading behavior as a deployment assumption. [Python 3.15 changes](https://docs.python.org/3/whatsnew/3.15.html) · [Free-threaded CPython](https://docs.python.org/3/howto/free-threading-python.html)

Type annotations describe contracts for static tools and libraries. Plain Python functions still accept values at runtime without enforcing those annotations. FastAPI and Pydantic interpret annotations to validate data at the application boundary. Python 3.14 and later defer annotation evaluation by default. Code that introspects annotations should use supported APIs rather than assuming raw annotations are already evaluated. [Python 3.14 annotation changes](https://docs.python.org/3/whatsnew/3.14.html#pep-649-pep-749-deferred-evaluation-of-annotations)

## Use uv for the project lifecycle

`uv add` updates dependencies and the lockfile. `uv sync` installs the locked project environment. `uv run` makes sure the environment is ready and runs a command. A project’s `requires-python` declares compatible interpreters, while `.python-version` chooses the local version. Use `uv sync --locked` for repeatable CI installs and `uv run --locked` to catch stale locks before a command runs. `--frozen` skips the freshness check, which can be useful for specific container cache layers. [uv project synchronization](https://docs.astral.sh/uv/concepts/projects/sync/)

<!-- learn:experiment python-python-and-uv -->

## Example · Validate configuration at startup

Save as `app/settings.py`. Run `uv run python -m app.settings`. Add `APP_REQUEST_TIMEOUT=1.5` to a local `.env` and try an invalid timeout. Pydantic Settings reads environment variables before dotenv values under its default source order. Production credentials belong in the deployment’s secret store. `SecretStr` masks display output and still leaves the actual value available to application code. [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/)

```python
# app/settings.py
from typing import Annotated, Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="APP_", env_file=".env", extra="ignore"
    )

    service_name: str = "Catalog"
    environment: Literal["development", "testing", "production"] = "development"
    request_timeout: Annotated[float, Field(gt=0, le=30)] = 2.0
    demo_read_token: SecretStr | None = None
    demo_write_token: SecretStr | None = None


if __name__ == "__main__":
    settings = Settings()
    print(
        settings.model_dump(include={"service_name", "environment", "request_timeout"})
    )
```

## Run the examples

Install uv and create a scratch project. These examples were checked with Python 3.15.3, FastAPI 0.169.1, and Pydantic 2.14.4. The FastAPI version constraint includes the built-in SSE API used in the [streaming example](/learn/software-engineering/python-streaming-and-realtime). [uv project guide](https://docs.astral.sh/uv/guides/projects/)

```sh
uv python install 3.15
uv init --bare --python 3.15 python-lab
cd python-lab
uv add 'fastapi>=0.135' 'uvicorn[standard]' 'pydantic>=2,<3' pydantic-settings httpx2 'sqlalchemy>=2,<3'
uv add --dev pytest ruff
mkdir -p app tests
```

Copy each code block to the file indicated at the top. Start with `app/settings.py` below and `app/catalog.py` from the [catalog example](/learn/software-engineering/fastapi-service-boundaries). The [service example](/learn/software-engineering/python-dependencies-and-lifespan) combines them into the application used for [testing](/learn/software-engineering/python-testing) and [deployment](/learn/software-engineering/python-deployment). The concurrency, database, authentication, and streaming examples also have independent entry points.

Use `uv run` from the project directory. Keep `pyproject.toml`, `uv.lock`, and `.python-version` in version control. The lockfile records the resolved dependencies and the Python pin selects the local interpreter. Use `uv sync --locked` in CI to catch manifest changes that need a new lockfile. [uv locking and syncing](https://docs.astral.sh/uv/concepts/projects/sync/)

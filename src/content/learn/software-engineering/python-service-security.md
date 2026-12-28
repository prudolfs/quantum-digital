## Separate identity from permission

Authentication verifies a caller’s credential. Authorization checks whether that caller can perform the operation on the specified resource. Return `401` with an authentication challenge for a missing or invalid bearer token. Use `403` when an authenticated caller lacks permission. Check object ownership or tenant access independently of a broad role. TLS protects the token in transit. CORS controls browser access to responses. Cookie-based sessions need appropriate cookie attributes and protection against cross-site request forgery. [OWASP REST security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)

Use the platform’s identity provider or an established library to validate signed tokens. Configure the expected issuer, audience, algorithms, and expiration checks. Keep credentials and personal information out of routine logs. Bound body sizes, request rates, and concurrent work. Validate uploads and use server-generated storage keys. For database reads and writes, bind user input as data. [OWASP file uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

<!-- learn:experiment python-service-security -->

## Example · Enforce separate read and write permissions

Save as `app/auth.py`. This lab uses two opaque credentials supplied by settings. It deliberately omits token issuance and user accounts. For a local test, export two different random values as `APP_DEMO_READ_TOKEN` and `APP_DEMO_WRITE_TOKEN`, then run `uv run uvicorn app.auth:app`. In `/docs`, authorize with the read token and check that the write operation returns `403`. The app rejects both operations when no token is configured. [FastAPI HTTP bearer API](https://fastapi.tiangolo.com/reference/security/#fastapi.security.HTTPBearer)

```python
# app/auth.py
from secrets import compare_digest
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.settings import Settings

Credential = Annotated[
    HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))
]
Permission = Literal["read", "write"]


def create_auth_app(settings: Settings | None = None) -> FastAPI:
    config = settings or Settings()
    read_token = (
        config.demo_read_token.get_secret_value() if config.demo_read_token else ""
    )
    write_token = (
        config.demo_write_token.get_secret_value() if config.demo_write_token else ""
    )
    if read_token and read_token == write_token:
        raise ValueError("Configure distinct read and write credentials.")

    app = FastAPI(title="Permission lab")

    def get_permission(credentials: Credential) -> Permission:
        if credentials:
            candidate = credentials.credentials.encode("utf-8")
            if read_token and compare_digest(candidate, read_token.encode("utf-8")):
                return "read"
            if write_token and compare_digest(candidate, write_token.encode("utf-8")):
                return "write"
        raise HTTPException(
            status_code=401,
            detail="Bearer credential required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    @app.get("/private")
    def read_private(
        permission: Annotated[Permission, Depends(get_permission)],
    ) -> dict[str, str]:
        return {"permission": permission}

    @app.post("/check-write")
    def check_write(
        permission: Annotated[Permission, Depends(get_permission)],
    ) -> dict[str, str]:
        if permission != "write":
            raise HTTPException(status_code=403, detail="Write permission required")
        return {"permission": permission}

    return app


app = create_auth_app()
```

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

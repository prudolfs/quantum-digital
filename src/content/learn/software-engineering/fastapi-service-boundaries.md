## ASGI, routes, and models

ASGI defines the interface between an application and a server handling protocols such as HTTP and WebSocket. Uvicorn provides that server. FastAPI uses parameter annotations to read path, query, header, and body values, validate them, and generate OpenAPI. Use `Annotated` for source-specific constraints. Treat URL query values as strings crossing an HTTP boundary. If a body field should reject values such as `"3"` for an integer, use field-level strict validation. [FastAPI request bodies](https://fastapi.tiangolo.com/tutorial/body/) · [Pydantic strict mode](https://docs.pydantic.dev/latest/concepts/strict_mode/)

Use Pydantic v2’s `model_validate`, `model_validate_json`, and `model_dump` for validation and serialization. A field validator checks or normalizes a particular input. A model validator can enforce rules across fields. Response models define public fields and validate returned data. Use a separate input, internal, and output shape where their fields differ. Limit the response to the data the client needs. [Pydantic models](https://docs.pydantic.dev/latest/concepts/models/) · [FastAPI response models](https://fastapi.tiangolo.com/tutorial/response-model/)

<!-- learn:experiment fastapi-service-boundaries -->

## Example · A catalog with CRUD and cursor pagination

Save as `app/catalog.py`, run `uv run uvicorn app.catalog:app`, then open `http://127.0.0.1:8000/docs`. The catalog is per application instance and resets on restart. Its item IDs increase in creation order, including after a deletion. When using an `after` cursor, keep the same filter as on the previous page. `PUT` replaces the public fields of an existing item. The [service example](/learn/software-engineering/python-dependencies-and-lifespan) imports the router and creates its store during startup.

<!-- learn:experiment cursor-page -->

```python
# app/catalog.py
from dataclasses import dataclass
from itertools import islice
from typing import Annotated, cast

from fastapi import (
    APIRouter,
    Depends,
    FastAPI,
    HTTPException,
    Path,
    Query,
    Request,
    Response,
)
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/items", tags=["catalog"])


class ItemInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: Annotated[str, Field(min_length=1, max_length=80)]
    stock: Annotated[int, Field(strict=True, ge=0)]


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    stock: int


class ItemPage(BaseModel):
    items: list[ItemOut]
    next_after: int | None


@dataclass(frozen=True, slots=True)
class Record:
    id: int
    name: str
    stock: int
    internal_note: str = "sample inventory"


class Catalog:
    def __init__(self) -> None:
        self.records: dict[int, Record] = {}
        self.next_id = 1

    def add(self, data: ItemInput) -> Record:
        record = Record(self.next_id, data.name, data.stock)
        self.records[record.id] = record
        self.next_id += 1
        return record

    def get(self, item_id: int) -> Record:
        record = self.records.get(item_id)
        if record is None:
            raise HTTPException(status_code=404, detail="Item not found")
        return record


def get_catalog(request: Request) -> Catalog:
    return cast(Catalog, request.app.state.catalog)


CatalogDep = Annotated[Catalog, Depends(get_catalog)]
ItemID = Annotated[int, Path(gt=0)]


@router.get("", response_model=ItemPage)
async def list_items(
    catalog: CatalogDep,
    after: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=50)] = 10,
    q: Annotated[str, Query(max_length=80)] = "",
) -> ItemPage:
    term = q.casefold()
    matches = (
        row
        for row in catalog.records.values()
        if row.id > after and term in row.name.casefold()
    )
    candidates = list(islice(matches, limit + 1))
    page = candidates[:limit]
    return ItemPage(
        items=[ItemOut.model_validate(row) for row in page],
        next_after=page[-1].id if len(candidates) > limit else None,
    )


@router.post("", response_model=ItemOut, status_code=201)
async def create_item(
    data: ItemInput, catalog: CatalogDep, response: Response
) -> Record:
    item = catalog.add(data)
    response.headers["Location"] = f"/items/{item.id}"
    return item


@router.get("/{item_id}", response_model=ItemOut)
async def read_item(item_id: ItemID, catalog: CatalogDep) -> Record:
    return catalog.get(item_id)


@router.put("/{item_id}", response_model=ItemOut)
async def replace_item(item_id: ItemID, data: ItemInput, catalog: CatalogDep) -> Record:
    current = catalog.get(item_id)
    updated = Record(item_id, data.name, data.stock, current.internal_note)
    catalog.records[item_id] = updated
    return updated


@router.delete("/{item_id}", status_code=204)
async def delete_item(item_id: ItemID, catalog: CatalogDep) -> Response:
    catalog.get(item_id)
    del catalog.records[item_id]
    return Response(status_code=204)


app = FastAPI(title="Catalog lab")
app.state.catalog = Catalog()
app.include_router(router)
```

## Related lessons

- [Build an HTTP API with Hono](/learn/software-engineering/node-hono-api) to compare request schemas and cursor pagination in the TypeScript service.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

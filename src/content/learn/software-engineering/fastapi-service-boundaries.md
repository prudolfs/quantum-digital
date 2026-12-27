## Put validation at the HTTP boundary

A Python version of the lesson importer has the same division of work as the [Node.js and Bun example](/learn/software-engineering/node-and-bun-service-boundaries). Pydantic parses request data. The use case owns rules that apply even if a background job calls it. A dependency supplies the live storage adapter or a test substitute.

Start with a **plan** endpoint so you can test the rules without writing records. Submit an empty list and the request contract rejects it before planning runs. Submit the same lesson ID twice and the use case rejects the duplicate. Both are invalid requests from the reader's perspective, but different code owns each decision. A plain function can unit-test the use case without creating an HTTP server.

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()


class ImportRequest(BaseModel):
    lesson_ids: list[str] = Field(min_length=1)


def plan_import(lesson_ids: list[str]) -> list[str]:
    if len(set(lesson_ids)) != len(lesson_ids):
        raise ValueError("Duplicate lesson ID")
    return lesson_ids


@app.post("/imports/plan")
def plan(request: ImportRequest) -> dict[str, list[str]]:
    try:
        return {"lesson_ids": plan_import(request.lesson_ids)}
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
```

For `{"lesson_ids":["perceptron","activation"]}` the endpoint returns the ordered plan. It does not write those lessons. A real submission would authenticate the caller, scope the operation to an authorized catalog, and pass the validated plan to storage. FastAPI's dependency mechanism is one way to provide the storage adapter. Use application lifespan to open and close process-wide resources such as a connection pool.

## Choose the right lifetime for work

Use awaitable clients inside asynchronous request handlers. Keep blocking I/O out of the event loop, and move long-running imports to a worker when they must survive a request or process restart. Test the transport mapping independently from the use case. Here the schema maps an empty list to a 422 response and the handler maps the duplicate rule to 409. Testing the pure function tells you the business rule holds. Testing the route tells you the client will get the response it was promised.

## Try it in a real feature

Run `plan_import` directly with a valid pair of lesson IDs and with a duplicate. Then make the same requests through the HTTP handler and compare their outcomes. Add a fake storage dependency if you extend the example to record the plan.

## Further reading

- [FastAPI: Dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/)

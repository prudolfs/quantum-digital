## Choose what to stream

Stream message chunks when users benefit from partial text. Use graph updates for progress and custom events for application milestones. With `version="v2"`, a graph stream uses typed chunks that distinguish modes such as `updates`, `messages`, and `custom`. Keep tool calls and private tool results out of the public stream. A transport such as Server-Sent Events is separate from the graph’s stream protocol. Define terminal events, cap the admission queue, and handle client disconnects. [LangChain streaming](https://docs.langchain.com/oss/python/langchain/streaming) · [FastAPI SSE](https://fastapi.tiangolo.com/tutorial/server-sent-events/)

## Give the request a budget

Build the agent and model client once per worker. Apply a deadline that includes time spent waiting for a concurrency slot and running tools. Bound inbound concurrency at the server or gateway as well as bounding active runs. Async cancellation can stop host-controlled work. External operations may still finish after a client disconnects, so use idempotency and track their outcome separately. Bind persistent thread IDs to authenticated owners if the app exposes a conversational endpoint. [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)

<!-- learn:experiment langchain-streaming-and-serving -->

## Example · Serve a public inventory fixture

Save as `app/service.py`. It imports `app/catalog_agent.py` from the [tools and agents example](/learn/software-engineering/langchain-tools-and-agents). Run `uv run uvicorn app.service:app --limit-concurrency 20`, then use `/docs` or the command below. Both endpoints accept an SKU. The server always selects the public demo tenant, and the fixture needs no credentials.

```sh
curl -N http://127.0.0.1:8000/stock/events \
  -H 'Content-Type: application/json' -d '{"sku":"A-100"}'
```

```python
# app/service.py
import asyncio
from collections.abc import AsyncIterator

from fastapi import FastAPI, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent
from langchain.messages import ToolMessage
from pydantic import BaseModel

from app.catalog_agent import SKU, CatalogContext, build_agent, final_text


class StockRequest(BaseModel):
    sku: SKU


class StockReply(BaseModel):
    message: str


def create_app() -> FastAPI:
    agent = build_agent()
    slots = asyncio.Semaphore(4)
    demo = CatalogContext("north")

    app = FastAPI(title="Inventory agent lab")

    @app.post("/stock")
    async def stock(payload: StockRequest) -> StockReply:
        try:
            async with asyncio.timeout(5), slots:
                result = await agent.ainvoke(
                    {"messages": [{"role": "user", "content": f"STOCK {payload.sku}"}]},
                    context=demo,
                )
        except TimeoutError as error:
            raise HTTPException(504, "Inventory lookup timed out") from error

        message = final_text(result["messages"])
        if message is None:
            raise HTTPException(502, "Agent produced no final reply")
        return StockReply(message=message)

    @app.post("/stock/events", response_class=EventSourceResponse)
    async def events(payload: StockRequest) -> AsyncIterator[ServerSentEvent]:
        answer = None
        try:
            async with asyncio.timeout(5), slots:
                async for chunk in agent.astream(
                    {"messages": [{"role": "user", "content": f"STOCK {payload.sku}"}]},
                    context=demo,
                    stream_mode="updates",
                    version="v2",
                ):
                    if chunk["type"] != "updates":
                        continue
                    for update in chunk["data"].values():
                        if isinstance(update, dict) and (
                            messages := update.get("messages")
                        ):
                            if any(
                                isinstance(message, ToolMessage) for message in messages
                            ):
                                yield ServerSentEvent(
                                    event="progress", data={"step": "inventory_checked"}
                                )
                            answer = final_text(messages) or answer
        except TimeoutError:
            yield ServerSentEvent(
                event="error", data={"detail": "Inventory lookup timed out"}
            )
            return

        if answer is None:
            yield ServerSentEvent(
                event="error", data={"detail": "Agent produced no final reply"}
            )
            return
        yield ServerSentEvent(event="answer", data={"message": answer})
        yield ServerSentEvent(event="done", data={"finished": True})

    return app


app = create_app()
```

The stream emits a progress step, the final text, and a terminal event. For a token feed, use the same event contract to send partial text separately from the completed answer.

## Related lessons

- Get the inventory agent the FastAPI example imports. [Tools, agents, and context](/learn/software-engineering/langchain-tools-and-agents)
- Review SSE event IDs, completion and when to choose a WebSocket. [Files, Server-Sent Events, and WebSockets](/learn/software-engineering/python-streaming-and-realtime)
- Review the completion contract and degraded responses at the application boundary. [Caching, streaming, and degraded modes](/learn/software-engineering/ai-delivery)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

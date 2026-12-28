## Test behavior at several levels

Test parsers, argument validation, tool authorization, and state updates deterministically. Use a fixture model to check the route through an agent. Inspect the chosen tool, its result, and the terminal answer. Use separate integration tests for provider-supported structured output, transport behavior, durable storage, and streaming. Live outputs may vary, so assert invariants and required fields rather than exact wording. [LangChain testing](https://docs.langchain.com/oss/python/langchain/test)

An evaluation dataset records inputs, expected outcomes or relevant evidence, and which constraints matter. Measure retrieval recall, citation support, task completion, bad tool calls, timeouts, cost, and latency separately. Include cases with missing evidence, ambiguous instructions, tenant boundaries, and backend failures. Compare to a fixed baseline. Calibrate model-based judges against human review and version the dataset and scoring rules. [LangSmith agent evaluation](https://docs.langchain.com/langsmith/evaluate-llm-application)

<!-- learn:experiment langchain-tests-and-evaluation -->

## Example · Check retrieval, permissions, and the API

Save as `tests/test_workflows.py`. It uses the [catalog agent](/learn/software-engineering/langchain-tools-and-agents), [approval workflow](/learn/software-engineering/langchain-durable-approvals), [retrieval pipeline](/learn/software-engineering/langchain-retrieval-and-rag), and [streaming service](/learn/software-engineering/langchain-streaming-and-serving). Run `uv run python -m pytest -q`. The mini retrieval benchmark measures recall at two. Its tiny dataset is useful for this fixture’s regressions, and a production dataset should cover more varied queries and sources.

```python
# tests/test_workflows.py
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from langchain.messages import AIMessage, ToolMessage
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.runnables import RunnableConfig
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.types import Command

from app.approval import review_graph
from app.catalog_agent import CatalogContext, build_agent, final_text
from app.retrieval import build_index, generate, retrieve
from app.service import create_app


def test_agent_uses_scoped_inventory() -> None:
    result = build_agent().invoke(
        {"messages": [{"role": "user", "content": "STOCK A-100"}]},
        context=CatalogContext("south"),
    )
    calls = [
        call
        for message in result["messages"]
        if isinstance(message, AIMessage)
        for call in message.tool_calls
    ]
    tools = [
        message for message in result["messages"] if isinstance(message, ToolMessage)
    ]
    assert [(call["name"], call["args"]) for call in calls] == [
        ("lookup_stock", {"sku": "A-100"})
    ]
    assert tools[0].tool_call_id == calls[0]["id"]
    assert final_text(result["messages"]) == "A-100: 8 units available."


def test_agent_cannot_read_other_tenants() -> None:
    result = build_agent().invoke(
        {"messages": [{"role": "user", "content": "STOCK A-200"}]},
        context=CatalogContext("north"),
    )
    assert final_text(result["messages"]) == "No matching stock record."


@pytest.mark.parametrize("decision", ["approve", "reject"])
def test_review_survives_reopening_checkpoint(tmp_path: Path, decision: str) -> None:
    config: RunnableConfig = {"configurable": {"thread_id": "draft-review"}}
    database = str(tmp_path / "reviews.sqlite3")
    with SqliteSaver.from_conn_string(database) as saver:
        paused = review_graph(saver).invoke(
            {"draft_id": "draft-7", "summary": "Describe the catalog filter."},
            config=config,
            version="v2",
        )
        (pending,) = paused.interrupts
        assert pending.value["draft_id"] == "draft-7"

    with SqliteSaver.from_conn_string(database) as saver:
        resolved = review_graph(saver).invoke(
            Command(resume={pending.id: decision}), config=config, version="v2"
        )
        assert resolved.value.get("decision") == decision
        assert not resolved.interrupts


def test_retrieval_recall_and_acl() -> None:
    index = build_index()
    cases = [
        ("return window", "north", {"north:returns:1:0"}),
        ("refund payment", "north", {"north:refunds:1:0"}),
        ("supplier discount", "south", {"south:supplier:1:0"}),
    ]
    recall = []
    for question, tenant, relevant in cases:
        documents = retrieve(index, question, tenant=tenant)
        assert all(document.metadata["tenant"] == tenant for document in documents)
        recall.append(
            len(relevant & {document.id for document in documents}) / len(relevant)
        )
    assert sum(recall) / len(recall) == 1.0
    assert retrieve(index, "supplier discount", tenant="north") == []


def test_unavailable_citation_fails_validation() -> None:
    model = GenericFakeChatModel(
        messages=iter(
            [
                AIMessage(
                    content='{"answer":"Five days.","citations":["south:supplier:1:0"]}'
                ),
            ]
        )
    )
    documents = retrieve(build_index(), "return window", tenant="north")
    with pytest.raises(ValueError, match="unavailable source"):
        generate(model, "return window", documents)


def test_same_agent_handles_two_requests_and_streams() -> None:
    with TestClient(create_app()) as client:
        for _ in range(2):
            assert client.post("/stock", json={"sku": "A-100"}).json() == {
                "message": "A-100: 3 units available."
            }
        response = client.post("/stock/events", json={"sku": "A-100"})
        assert response.headers["content-type"].startswith("text/event-stream")
        assert "event: progress" in response.text
        assert "event: answer" in response.text
        assert "event: done" in response.text
        assert client.post("/stock", json={"sku": "invalid"}).status_code == 422
```

## Related lessons

- Review the framework-independent evaluation checks before testing the LangChain implementation. [Evaluation and regression tests](/learn/software-engineering/ai-evaluation)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

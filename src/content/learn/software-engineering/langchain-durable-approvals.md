## Put the pause before the action

An interrupt saves a workflow checkpoint and returns an approval request. Resume on the same thread with `Command(resume=...)`. With `version="v2"`, the result exposes `.interrupts` and `.value`. A resumed node starts at its beginning, so code before the interrupt can run again. Put external mutations after the gate or make them safely repeatable. Persist the exact action being approved and authorize the reviewer, the thread, and the final action on the server. An edited payload needs fresh validation. [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)

For an agent that already calls tools, `HumanInTheLoopMiddleware` can pause specified tool calls for approve, edit, or reject decisions. Use a checkpointer and keep the order of decisions aligned with the pending actions. If the application owns a fixed review sequence, a small graph can express the gate directly. [Agent approval middleware](https://docs.langchain.com/oss/python/langchain/human-in-the-loop)

<!-- learn:experiment langchain-durable-approvals -->

## Example · Resume a review after reopening its checkpoint

Save as `app/approval.py` and run `uv run python -m app.approval`. The workflow records a decision on a fictional release-note draft. It opens a fresh graph and checkpointer before resuming the same thread from SQLite. Set the decision to `"reject"` to see the other outcome. Use a server-grade checkpointer for a distributed deployment. [SQLite checkpointer](https://pypi.org/project/langgraph-checkpoint-sqlite/)

```python
# app/approval.py
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Literal, NotRequired, TypedDict

from langchain_core.runnables import RunnableConfig
from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class ReviewState(TypedDict):
    draft_id: str
    summary: str
    decision: NotRequired[Literal["approve", "reject"]]


def review(state: ReviewState) -> dict[str, str]:
    decision = interrupt({"draft_id": state["draft_id"], "summary": state["summary"]})
    if decision not in ("approve", "reject"):
        raise ValueError("Expected approve or reject.")
    return {"decision": decision}


def review_graph(checkpointer: SqliteSaver):
    builder = StateGraph(ReviewState)
    builder.add_node("review", review)
    builder.add_edge(START, "review")
    builder.add_edge("review", END)
    return builder.compile(checkpointer=checkpointer)


def main() -> None:
    config: RunnableConfig = {"configurable": {"thread_id": "release-draft-7"}}
    with TemporaryDirectory() as directory:
        database = str(Path(directory) / "checkpoints.sqlite3")
        with SqliteSaver.from_conn_string(database) as saver:
            paused = review_graph(saver).invoke(
                {"draft_id": "draft-7", "summary": "Describe the new catalog filter."},
                config=config,
                version="v2",
            )
            (pending,) = paused.interrupts
            print("Pending:", pending.value)

        with SqliteSaver.from_conn_string(database) as saver:
            resolved = review_graph(saver).invoke(
                Command(resume={pending.id: "approve"}), config=config, version="v2"
            )
            print("Decision:", resolved.value.get("decision"))


if __name__ == "__main__":
    main()
```

## Related lessons

- See how an approval binds to the draft operation itself. [Tool authority and durable writes](/learn/software-engineering/ai-workflows)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

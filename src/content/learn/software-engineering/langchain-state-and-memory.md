## Give each kind of data a home

A graph contains nodes that read state and return updates, and edges that determine execution order. A state field normally replaces its previous value. A reducer controls how updates accumulate. `MessagesState` provides a message reducer that appends new messages and can replace a message with the same ID. Graph state holds working data for the current thread. Runtime context holds trusted inputs for this invocation. A store holds explicitly selected records that can outlive a thread. [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)

A checkpointer saves execution state under a thread ID. Authenticate callers and derive or authorize thread IDs before reading or resuming state. Scope cross-thread store namespaces by tenant and user. Define what you retain, how long it lives, where it came from, and how someone can correct or delete it. In-memory implementations are useful for labs. Use durable storage for runs that must survive a process restart. [Graph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)

## Assemble context at the model boundary

A persistent history can be larger than the model’s context window. Select recent turns, relevant retrieved facts, and useful summaries before invoking the model. Preserve relationships between tool calls and responses when trimming messages. Keep provenance for recalled facts. Externalize large files and use references in graph state. [Short-term memory](https://docs.langchain.com/oss/python/langchain/short-term-memory) · [Context engineering](https://docs.langchain.com/oss/python/langchain/context-engineering)

<!-- learn:experiment langchain-state-and-memory -->

## Example · Separate thread history from user preferences

Save as `app/memory.py` and run `uv run python -m app.memory`. The two invocations on thread A accumulate human messages. Thread B starts a new conversation and reads the same preference because the user namespace is the same. The graph uses a deterministic node to make both counts easy to verify.

<!-- learn:experiment prompt-window -->

```python
# app/memory.py
from dataclasses import dataclass

from langchain.messages import AIMessage, HumanMessage
from langchain_core.runnables import RunnableConfig
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.runtime import Runtime
from langgraph.store.memory import InMemoryStore


@dataclass(frozen=True)
class UserContext:
    tenant: str
    user_id: str

    def namespace(self) -> tuple[str, ...]:
        return (self.tenant, self.user_id, "preferences")


def describe(
    state: MessagesState, runtime: Runtime[UserContext]
) -> dict[str, list[AIMessage]]:
    if runtime.store is None:
        raise RuntimeError("The workflow needs a preference store.")
    preference = runtime.store.get(runtime.context.namespace(), "language")
    language = preference.value["language"] if preference else "en"
    turns = sum(isinstance(message, HumanMessage) for message in state["messages"])
    return {
        "messages": [
            AIMessage(content=f"Turns in this thread: {turns}. Language: {language}.")
        ]
    }


def main() -> None:
    store = InMemoryStore()
    user = UserContext("north", "learner")
    store.put(user.namespace(), "language", {"language": "lv"})

    builder = StateGraph(MessagesState, context_schema=UserContext)
    builder.add_node("describe", describe)
    builder.add_edge(START, "describe")
    builder.add_edge("describe", END)
    graph = builder.compile(checkpointer=InMemorySaver(), store=store)

    for thread in ("thread-a", "thread-a", "thread-b"):
        config: RunnableConfig = {"configurable": {"thread_id": thread}}
        output = graph.invoke(
            {"messages": [HumanMessage(content="Show my thread and preference.")]},
            config=config,
            context=user,
        )
        print(output["messages"][-1].text)


if __name__ == "__main__":
    main()
```

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

## Choose the smallest abstraction that fits

A single model call is sufficient for a one-step operation. A fixed sequence of steps suits tasks with a known order. An agent is useful when the model must select an action after seeing intermediate results. Use LangGraph directly when state transitions, branches, interruption, or resume behavior belong to the application. An agent can also be one node in a larger graph. [LangChain overview](https://docs.langchain.com/oss/python/langchain/overview) · [LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)

`langchain-core` contains model interfaces, messages, Runnables, and documents. Provider packages implement particular APIs. The `langchain` package exposes the high-level agent API. LangGraph supplies execution and persistence, and LangSmith provides tracing and evaluation. Older examples using `LLMChain`, legacy agent executors, or conversation buffers may use classes moved to `langchain-classic`. For new code, choose a direct call, a Runnable, or `create_agent` based on what the workflow does. [LangChain v1 migration guide](https://docs.langchain.com/oss/python/migrate/langchain-v1)

## Read roles and content blocks

A chat model receives messages. System messages establish instructions, human messages carry input, AI messages contain model output, and tool messages associate results with model tool-call IDs. AI messages can contain structured content blocks, tool requests, and usage metadata. Use `.text` for text and inspect `.content_blocks` or `.tool_calls` when you need more. Standardized blocks help normalize providers without guaranteeing identical model capabilities. [Messages](https://docs.langchain.com/oss/python/langchain/messages)

<!-- learn:experiment langchain-models-and-messages -->

## Example · Invoke and stream a chat model

Save as `app/messages_demo.py` and run `uv run python -m app.messages_demo`. It uses one scripted response per call. Stream consumers can print text chunks while leaving tool and other content blocks available for separate handling.

```python
# app/messages_demo.py
from collections.abc import Iterator

from langchain.messages import AIMessage, HumanMessage, SystemMessage
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel


def replies() -> Iterator[AIMessage]:
    yield AIMessage(content="A queue distributes work to consumers.")
    yield AIMessage(content="A stream retains an ordered history for replay.")


def main() -> None:
    model = GenericFakeChatModel(messages=replies())
    messages = [
        SystemMessage(content="Explain infrastructure concepts in plain language."),
        HumanMessage(content="Compare queues and streams."),
    ]

    print(model.invoke(messages).text)
    for chunk in model.stream(messages):
        if chunk.text:
            print(chunk.text, end="", flush=True)
    print()


if __name__ == "__main__":
    main()
```

## Run the examples

Create a scratch project with uv. The examples were checked with Python 3.15.3, LangChain 1.7.1, and LangGraph 1.3.6. Keep your lockfile when upgrading or deploying. [uv project guide](https://docs.astral.sh/uv/guides/projects/) · [LangChain Python overview](https://docs.langchain.com/oss/python/langchain/overview)

```sh
uv python install 3.15
uv init --bare --python 3.15 langchain-lab
cd langchain-lab
uv add 'langchain>=1.7,<2' 'langgraph>=1.3,<2' 'pydantic>=2,<3'
uv add langgraph-checkpoint-sqlite langchain-text-splitters numpy langsmith
uv add 'fastapi>=0.135' 'uvicorn[standard]' httpx2
uv add --dev pytest ruff
mkdir -p app tests
```

Save each Python block to the file indicated at the top. Run commands from the scratch project directory. The [streaming service](/learn/software-engineering/langchain-streaming-and-serving) imports the [catalog agent](/learn/software-engineering/langchain-tools-and-agents). The [test suite](/learn/software-engineering/langchain-tests-and-evaluation) covers both, along with approvals and retrieval.

For a live experiment, install the chosen provider’s integration, configure its credentials outside source, and pass a supported `provider:model` to `init_chat_model`. Check the integration’s capabilities for tools, schemas, and streaming. Keep tracing disabled for local example runs if it is enabled in your environment. [LangChain model integrations](https://docs.langchain.com/oss/python/langchain/models)

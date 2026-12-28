## Describe capabilities in code

A tool has a name, a description, an input schema, and an implementation. Binding tools to a model lets it propose tool calls. An agent created with `create_agent` executes selected tools, appends the results, and calls the model again until it has a final response or stops. Keep tools narrow. Type and validate arguments, enforce permissions in the implementation, and bound result size. Give production credentials to the application code that needs them, outside messages and model-visible arguments. [LangChain tools](https://docs.langchain.com/oss/python/langchain/tools) · [Agents](https://docs.langchain.com/oss/python/langchain/agents)

Runtime context carries trusted invocation inputs such as a tenant or configured dependencies. Obtain identity from the server’s authentication layer. Use `@dynamic_prompt` to tailor instructions to that context. Middleware can limit model and tool calls or apply a narrow retry policy. Keep a separate deadline and budget for the complete request. For operations with side effects, use idempotency keys and require approval when the consequences warrant it. [Context engineering](https://docs.langchain.com/oss/python/langchain/context-engineering) · [Built-in middleware](https://docs.langchain.com/oss/python/langchain/middleware/built-in)

<!-- learn:experiment langchain-tools-and-agents -->

## Example · Look up tenant-scoped stock

Save as `app/catalog_agent.py` and run `uv run python -m app.catalog_agent`. A stateless model fixture produces a tool call from the test input, then turns the tool’s result into the final message. Only the SKU reaches the tool’s model-visible schema. The same SKU deliberately has different counts in two tenants. The tool uses trusted runtime context to select the record.

```python
# app/catalog_agent.py
import re
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from typing import Annotated, Any, Self
from uuid import uuid4

from langchain.agents import create_agent
from langchain.agents.middleware import (
    AgentMiddleware,
    ModelCallLimitMiddleware,
    ToolCallLimitMiddleware,
)
from langchain.messages import AIMessage, AnyMessage, ToolMessage
from langchain.tools import ToolRuntime, tool
from langchain_core.callbacks import CallbackManagerForLLMRun
from langchain_core.language_models import BaseChatModel
from langchain_core.messages import BaseMessage
from langchain_core.outputs import ChatGeneration, ChatResult
from langchain_core.tools import BaseTool
from pydantic import Field

SKU = Annotated[str, Field(pattern=r"^A-[0-9]{3}$")]
STOCK = {"north": {"A-100": 3}, "south": {"A-100": 8, "A-200": 12}}


@dataclass(frozen=True)
class CatalogContext:
    tenant: str


@tool
def lookup_stock(sku: SKU, runtime: ToolRuntime[CatalogContext]) -> str:
    """Return the quantity of one catalog item by SKU."""
    count = STOCK.get(runtime.context.tenant, {}).get(sku)
    if count is None:
        return "No matching stock record."
    return f"{sku}: {count} units available."


class CatalogFixture(BaseChatModel):
    @property
    def _llm_type(self) -> str:
        return "catalog-fixture"

    def bind_tools(
        self,
        tools: Sequence[dict[str, Any] | type | Callable[..., Any] | BaseTool],
        *,
        tool_choice: str | None = None,
        **kwargs: Any,
    ) -> Self:
        return self

    def _generate(
        self,
        messages: list[BaseMessage],
        stop: list[str] | None = None,
        run_manager: CallbackManagerForLLMRun | None = None,
        **kwargs: Any,
    ) -> ChatResult:
        last = messages[-1]
        match = re.fullmatch(r"STOCK (A-[0-9]{3})", last.text)
        if isinstance(last, ToolMessage):
            reply = AIMessage(content=last.text)
        elif match:
            reply = AIMessage(
                content="",
                tool_calls=[
                    {
                        "name": "lookup_stock",
                        "args": {"sku": match[1]},
                        "id": uuid4().hex,
                    }
                ],
            )
        else:
            reply = AIMessage(content="Send a question in the form STOCK A-100.")
        return ChatResult(generations=[ChatGeneration(message=reply)])


def build_agent(model: BaseChatModel | None = None):
    middleware: list[AgentMiddleware[Any, CatalogContext, None]] = [
        ModelCallLimitMiddleware[None, CatalogContext](
            run_limit=3, exit_behavior="error"
        ),
        ToolCallLimitMiddleware[None, CatalogContext](
            run_limit=1, exit_behavior="error"
        ),
    ]
    return create_agent(
        model=model or CatalogFixture(),
        tools=[lookup_stock],
        system_prompt="Use the inventory tool for stock questions. Report its result.",
        context_schema=CatalogContext,
        middleware=middleware,
    )


def final_text(messages: Sequence[AnyMessage]) -> str | None:
    if messages and isinstance(last := messages[-1], AIMessage) and not last.tool_calls:
        return last.text or None
    return None


if __name__ == "__main__":
    agent = build_agent()
    for tenant in ("north", "south"):
        result = agent.invoke(
            {"messages": [{"role": "user", "content": "STOCK A-100"}]},
            context=CatalogContext(tenant),
        )
        print(tenant, final_text(result["messages"]))
```

## Related lessons

- Review how the host authorizes an operation and prevents duplicate writes. [Tool authority and durable writes](/learn/software-engineering/ai-workflows)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

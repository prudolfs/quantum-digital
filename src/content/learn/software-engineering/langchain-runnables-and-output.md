## Compose a predictable pipeline

Runnables share methods such as `invoke`, `ainvoke`, `batch`, and `stream`. The LangChain Expression Language composes compatible steps with `|`. Keep the type at each boundary clear. A chat prompt builds messages, a chat model produces an AI message, and a parser extracts text or a typed value. Ordinary functions can also make a fixed workflow easier to read.

Use `RunnableConfig` to pass tags, metadata, or concurrency limits. A default batch often runs several invocations concurrently on the client. A provider-side batch endpoint can have different pricing, queueing, and delivery semantics. Set a concurrency budget and keep independent requests out of shared mutable fixtures. [Runnable reference](https://reference.langchain.com/python/langchain_core/runnables/) · [LangChain model batching](https://docs.langchain.com/oss/python/langchain/models)

## Validate the output separately from the facts

Pydantic validates field types and constraints. A plausible value can still be factually wrong or omit important information. Business checks might compare a proposed label to allowed workflow states or check citations against retrieved sources. A text parser validates the model’s actual response after generation. A model that supports structured output can enforce or request a schema using `with_structured_output`. For an agent, use `response_format` and read `structured_response`. When choosing explicitly, `ProviderStrategy` uses compatible provider-native schema handling and `ToolStrategy` uses a tool call. [LangChain structured output](https://docs.langchain.com/oss/python/langchain/structured-output)

<!-- learn:experiment langchain-runnables-and-output -->

## Example · Extract a support ticket

Save as `app/extract.py` and run `uv run python -m app.extract`. The fixture emits a single JSON message. Replace `priority` in the fixture with `"urgent"` to see the schema reject the result. For a live model that supports structured output, use `prompt | model.with_structured_output(Ticket)` with a prompt tailored to that schema and inspect any parsing or provider errors at the boundary.

```python
# app/extract.py
from typing import Annotated, Literal

from langchain.messages import AIMessage
from langchain_core.language_models import BaseChatModel
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, ConfigDict, Field


class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    category: Literal["account", "billing", "technical", "other"]
    priority: Annotated[int, Field(ge=1, le=5)]
    summary: Annotated[str, Field(min_length=1, max_length=160)]


def extractor(model: BaseChatModel):
    parser = PydanticOutputParser(pydantic_object=Ticket)
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", "Extract a support ticket from the message only.\n{schema}"),
            ("human", "{message}"),
        ]
    ).partial(schema=parser.get_format_instructions())
    return prompt | model | parser


def main() -> None:
    model = GenericFakeChatModel(
        messages=iter(
            [
                AIMessage(
                    content='{"category":"account","priority":3,"summary":"Sign-in is blocked."}'
                ),
            ]
        )
    )
    ticket = extractor(model).invoke({"message": "I cannot sign in right now."})
    print(ticket.model_dump())


if __name__ == "__main__":
    main()
```

## Related lessons

- Review the model response contract and the checks that belong in the host application. [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

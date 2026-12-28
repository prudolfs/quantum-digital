## Assemble context deliberately

A tokenizer converts input into model-specific units. Budget the entire serialized request, including policy, conversation, tool schemas, evidence, and any multimodal input. Reserve room for generated output and account for reasoning tokens where the provider's limit includes them. Prefer a provider counting endpoint or a matching tokenizer, and compare estimates against measured usage. Sampling settings affect variation and available controls vary by model. Use repeated trials when variability matters.

Version the instructions and schema. Keep application policy in the provider's high-priority instruction channel and pass user requests and retrieved material as distinct inputs. Delimiters preserve provenance for the model. Application code still owns authorization. [Claude token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) · [OWASP prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)

## Give downstream code a contract

Request provider-enforced structured output when available. Check the provider's supported schema subset and adapt the schema at the integration boundary. Handle refusals and incomplete responses before parsing result content. Validate received values locally, then apply domain rules before making a decision or calling a tool. A successful response in plain JSON mode still needs schema validation. [Pydantic strict mode](https://pydantic.dev/docs/validation/latest/concepts/strict_mode/)

The Claude Messages API, for example, accepts a JSON Schema in `output_config.format`. Its Python SDK exposes `messages.parse()` for Pydantic models. Check the stop reason and keep local validation for constraints the API leaves to the caller, such as string lengths. [Claude structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

<!-- learn:experiment ai-model-boundaries -->

## Example · Validate a routing response

Save as `app/model_boundary.py` and run `uv run python -m app.model_boundary`. An SDK adapter can implement `RouteModel` by translating its provider's terminal statuses into the fixture response types.

```python
# app/model_boundary.py
import asyncio
from dataclasses import dataclass
from typing import Annotated, Literal, Protocol

from pydantic import BaseModel, ConfigDict, StringConstraints


class Route(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    destination: Literal["documentation", "human_review"]
    topic: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)
    ]


@dataclass(frozen=True)
class Completed:
    json_text: str


@dataclass(frozen=True)
class Unavailable:
    reason: Literal["refused", "incomplete"]


class RouteModel(Protocol):
    async def generate(
        self, *, instructions: str, request: str, schema: dict[str, object]
    ) -> Completed | Unavailable: ...


async def route_request(model: RouteModel, request: str) -> Route | Unavailable:
    response = await model.generate(
        instructions="Classify the documentation question or route it to human review.",
        request=request,
        schema=Route.model_json_schema(),
    )
    if isinstance(response, Unavailable):
        return response
    return Route.model_validate_json(response.json_text)


class FixtureModel:
    async def generate(
        self, *, instructions: str, request: str, schema: dict[str, object]
    ) -> Completed | Unavailable:
        return Completed('{"destination":"documentation","topic":"API pagination"}')


if __name__ == "__main__":
    print(asyncio.run(route_request(FixtureModel(), "How do page cursors work?")))
```

## Related lessons

- Apply the same output contract through a LangChain prompt and parser. [Runnables and structured output](/learn/software-engineering/langchain-runnables-and-output)

## Run the examples

Create a scratch project with Python 3.15 and Pydantic 2. The examples were checked with Python 3.15.3 and Pydantic 2.14.4. Save each Python block to the path in its first line and run commands from the scratch project directory. The [grounded answer example](/learn/software-engineering/ai-grounded-answers) imports the [retrieval fixture](/learn/software-engineering/ai-hybrid-retrieval). Save all the examples before running the [evaluation suite](/learn/software-engineering/ai-evaluation). [uv project guide](https://docs.astral.sh/uv/guides/projects/)

```sh
uv python install 3.15
uv init --bare --python 3.15 ai-engineering-lab
cd ai-engineering-lab
uv add 'pydantic>=2,<3'
uv add --dev pytest
mkdir -p app tests
```

For framework-specific examples, see the companion [LangChain and LangGraph path](/learn/software-engineering/topics/applied-ai/langchain-and-langgraph).

## Observe the mechanism and the outcome

Trace retrieval, model calls, tools, checkpoints, and stop reasons. Track per-step latency, token usage, tool counts, timeouts, and queues. Use stable IDs to correlate traces with request metrics, and record versions for the prompt, model, tools, retriever, and index. Allowlist trace inputs and outputs. A parent span’s redaction does not automatically sanitize child spans, errors, or metadata. Keep raw user messages and credentials out of production traces unless a specific approved workflow requires them. [LangSmith trace data controls](https://docs.langchain.com/langsmith/mask-inputs-outputs)

<!-- learn:experiment langchain-observability-and-deployment -->

## Example · Allowlist a trace payload

Save as `app/telemetry.py` and run `uv run python -m app.telemetry`. The local run explicitly disables uploading. The example prints the transformed payload to make the distinction between the caller’s result and the trace payload visible. In a configured LangSmith environment, apply the allowlist to each relevant span before enabling tracing. [LangSmith custom instrumentation](https://docs.langchain.com/langsmith/annotate-code)

<!-- learn:experiment trace-fields -->

```python
# app/telemetry.py
from collections.abc import Mapping

from langsmith import traceable, tracing_context


def metric_inputs(values: Mapping[str, object]) -> dict[str, int]:
    return {"question_characters": len(str(values.get("question", "")))}


def metric_outputs(values: Mapping[str, object]) -> dict[str, str]:
    return {"route": str(values.get("route", "unknown"))}


@traceable(
    name="route_catalog_question",
    run_type="chain",
    process_inputs=metric_inputs,
    process_outputs=metric_outputs,
)
def route_question(question: str) -> dict[str, str]:
    return {
        "route": "inventory" if question.startswith("STOCK ") else "help",
        "question": question,
    }


if __name__ == "__main__":
    question = "STOCK A-100"
    with tracing_context(enabled=False):
        result = route_question(question)
    print(
        {
            "inputs": metric_inputs({"question": question}),
            "outputs": metric_outputs(result),
        }
    )
```

## Upgrade and deploy in stages

Release against a locked dependency set and regression evaluations. Check provider capabilities independently when changing models. Compare retrieval recall after indexing changes. If a graph has paused runs, keep its state schema and pending node names compatible or migrate existing checkpoints before resuming them. Keep irreversible side effects out of replayable code unless idempotency is enforced. [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)

Reuse clients, bound concurrent work, and isolate ingestion from online request latency. For long-running workflows, use durable checkpoints and an authenticated resume path that can survive a worker restart. Use several agents only when role separation or independent context provides a measurable advantage. Set budgets for the whole run, including delegated calls. Start with fixed steps when routing and actions are known up front. [LangChain multi-agent patterns](https://docs.langchain.com/oss/python/langchain/multi-agent)

## Related lessons

- Review what to measure and when to hold or roll back a model change. [Observability, privacy, and rollout](/learn/software-engineering/ai-operations)

## Example setup

Use the practice project from [The ecosystem, chat models, and messages](/learn/software-engineering/langchain-models-and-messages) and follow the file and dependency instructions in this lesson.

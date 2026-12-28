## Pick a path for the task

| Requirement | Start with |
| --- | --- |
| A fixed sequence of steps and known branches | A workflow with ordinary application code |
| Private, changing, or attributable facts | Retrieval over authorized sources |
| A current value or domain operation | A typed tool backed by the authoritative service |
| Repeated behavior that misses a measured target | A prompt and model baseline, then fine-tuning if the gap persists |
| A changing sequence of semantic choices | A bounded agent with a small tool set |

A simple provider SDK can handle a fixed workflow. A framework earns its place when integrations, checkpointing, human review, or observability simplify the system. Keep request, response, and failure types at the application boundary so domain code can evolve independently. [LangGraph workflows and agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents)

## Route on measured requirements

Compare candidates on representative tasks, including structured-output validity, tool reliability, language or modality coverage, latency percentiles, and cost per successful task. Include provider quotas and data handling in the decision. Pin model snapshots where available and record the returned model ID. Version prompts, schemas, retrieval settings, and tool contracts alongside model changes.

Start with capability constraints such as image input, tool support, and context limits. Then test whether a smaller model clears the quality threshold for common cases. Send uncertain cases to a separately evaluated model or a human. Measure routing errors, handoff rates, and the total cost of the route, including the classification call if it uses a model.

<!-- learn:experiment ai-system-design -->

## Adapt behavior with a held-out test set

Improve task instructions and examples before investing in training. Fine-tune for measured gaps such as consistent labeling, specialized request patterns, or a repeated style. LoRA trains a small set of additional parameters for a compatible base model. Keep the base revision, adapter, training data version, and evaluation split together. Compare with the strongest prompt or retrieval baseline and retest safety and domain boundaries. Use retrieval alongside tuning when answers also need current, attributable evidence. [Hugging Face parameter-efficient fine-tuning](https://huggingface.co/docs/transformers/peft)

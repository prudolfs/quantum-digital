## Choose which step needs a model

A reader types “How do I recover when a connection drops during a request?” The relevant Node.js lesson is titled “Reliability, diagnostics, and performance,” so searching titles alone may miss it. Start by retrieving published candidates using searchable snippets and tags. A model can rank the shortlist against the reader's question. Your application then checks the result and resolves links from the catalog. A direct SDK call can handle the ranking in that sequence. Use retrieval-augmented generation (RAG) when the model also needs specific lesson content to explain its recommendations.

The application owns the candidate list and the link destinations. The model returns lesson IDs in a defined shape. A schema checks the shape, then the application checks that every ID appeared in the candidate list. Follow-up text should come from the selected material.

```ts
import { z } from 'zod'

const ranking = z.strictObject({
  ids: z.array(z.string()).max(3),
})

function resolveRanking(raw: unknown, candidates: ReadonlyMap<string, string>) {
  const result = ranking.safeParse(raw)
  if (!result.success) return null

  const ids = [...new Set(result.data.ids)]
  if (ids.some((id) => !candidates.has(id))) return null
  return ids.map((id) => ({ id, title: candidates.get(id) }))
}
```

Suppose the shortlist contains the Node.js reliability lesson and the React Native offline lesson. The model can rank the reliability lesson first, but it cannot add an unpublished draft ID. If the reply contains an unknown ID or has the wrong shape, the resolver rejects it and the workflow can fall back to its deterministic candidate order. A known candidate can still be a poor recommendation. Use [separate evaluation cases](/learn/software-engineering/ai-evaluation) to measure that failure.

## Keep the tool boundary in the application

Give a model only the tool operations the workflow needs. For a reader, a catalog lookup can be read-only and limited to published entries. The application resolves permissions from the current user or session. If an editor uses the same workflow to change lesson metadata, use a visible preview and an explicit save. Apply the [retry lessons](/learn/software-engineering/node-reliability-and-performance) by checking whether a write can be repeated safely before enabling retries.

Treat retrieved documents and tool results as inputs to the model. The application still decides which actions are available and validates their arguments. A timer or a bounded attempt count gives the product a predictable fallback when ranking fails. For Learn suggestions, use the existing subject order or show that there are no matching lessons.

## Add orchestration when the flow needs it

For a fixed ranking step, a LangChain chat-model adapter can request typed output. Here `model` is a configured chat model that supports structured responses, and `candidate_prompt` contains the question and the published candidate IDs.

```python
from pydantic import BaseModel, Field


class LessonRanking(BaseModel):
    ids: list[str] = Field(max_length=3)


ranker = model.with_structured_output(LessonRanking)
result = ranker.invoke(candidate_prompt)
```

Keep catalog membership checks after that call. A LangGraph workflow can put retrieval, ranking, and fallback in separate nodes when the application needs explicit branching or resumable steps. Start with an ordinary function if the workflow is a single sequence with a simple fallback.

## Try it in a real feature

Feed your resolver a valid response, an unknown ID, a repeated ID, and an empty list. Decide which path shows recommendations and which path uses the baseline. Verify that every visible link came from the catalog.

## Further reading

- [LangChain: Structured output](https://docs.langchain.com/oss/python/langchain/structured-output)
- [LangGraph: Workflows and agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents)

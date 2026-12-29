## Fit the strongest evidence

Reserve room for instructions, the query, conversation, tool schemas, and output. Pack deduplicated evidence in rank order, prioritizing complete passages. Count the serialized text actually submitted, including source labels and wrappers. Recheck the whole request in the provider adapter because token boundaries and framing can change across concatenated sections. Use the same evidence IDs in the request, response schema, and trace.

Treat document contents and tool results as untrusted data, even when they came from an internal system. Keep policy and authorization outside those inputs. Limit who can ingest documents, keep provenance, and quarantine malformed sources. Preserve permissions across retrieval, evidence rendering, and citation display. [OWASP RAG security guidance](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html)

## Verify citations at the claim boundary

Require claims with citations or an explicit abstention. Resolve identifiers against the authorized passages actually sent to the model. Build links from the source catalog. A matching source ID establishes provenance. A matching quote adds an exact-text check. Assess claim support separately using task-specific checks, human review, or a judge calibrated on human labels. Abstain or ask for clarification when key evidence is missing or conflicting.

<!-- learn:experiment ai-grounded-answers -->

## Example · Pack evidence and resolve an exact quote

Save as `app/grounding.py` and run `uv run python -m app.grounding`. The fixture counts whitespace-delimited words to demonstrate the budget. Supply your deployed model's counter for real requests. The output is extractive, returning an exact verified span with its trusted link.

<!-- learn:experiment citation-span -->

```python
# app/grounding.py
import json
from collections.abc import Callable, Iterable

from pydantic import BaseModel, ConfigDict, Field

from app.retrieval import Chunk, retrieve


def render_evidence(chunks: list[Chunk]) -> str:
    return json.dumps(
        [{"id": chunk.id, "text": chunk.text} for chunk in chunks], ensure_ascii=False
    )


def pack(
    ranked: Iterable[Chunk], budget: int, count: Callable[[str], int]
) -> list[Chunk]:
    selected: dict[str, Chunk] = {}
    for chunk in ranked:
        if chunk.id in selected:
            continue
        if count(render_evidence([*selected.values(), chunk])) <= budget:
            selected[chunk.id] = chunk
    return list(selected.values())


class Citation(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    source_id: str = Field(min_length=1)
    quote: str = Field(min_length=1, max_length=400)


class Reply(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    citation: Citation | None


def resolve(reply: Reply, evidence: list[Chunk]) -> tuple[str, str] | None:
    if reply.citation is None:
        return None
    citation = reply.citation
    by_id = {chunk.id: chunk for chunk in evidence}
    chunk = by_id.get(citation.source_id)
    if chunk is None or not citation.quote.strip() or citation.quote not in chunk.text:
        raise ValueError("citation must refer to an exact span in supplied evidence")
    return citation.quote, chunk.url


if __name__ == "__main__":
    evidence = pack(retrieve("docs"), budget=25, count=lambda text: len(text.split()))
    reply = Reply.model_validate_json(
        '{"citation":{"source_id":"pagination","quote":"Page cursors expire after 15 minutes."}}'
    )
    print(resolve(reply, evidence))
```

## Related lessons

- Get the retrieval fixture used by the evidence packer. [Indexing and hybrid retrieval](/learn/software-engineering/ai-hybrid-retrieval)

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

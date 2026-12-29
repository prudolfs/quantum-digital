## Build an index from versioned sources

Parse documents using their structure. Keep a function signature with parameter notes and a table with its headers. Preserve headings, anchors, and parent context. Split large sections at semantic boundaries and test chunk sizes using retrieval cases. Track stable chunk IDs, source revisions, tenant and access labels, parser and chunker versions, and canonical links. Use idempotent upserts, reconcile deletions, and monitor index lag and parse failures. [OWASP RAG security guidance](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html)

An embedding maps a query or document to a vector. Record the model revision, paired query and document encoders or prefixes, dimensions, preprocessing, normalization, and distance metric. Query and document settings can differ when a model defines a compatible pair. Equal dimensions alone tell you little about compatibility. Use exact search as a baseline for approximate search and measure the recall and latency trade-off. For an embedding migration, backfill a parallel index, keep it current through changes and deletions, compare results, then switch reads with a rollback path.

## Combine lexical and semantic ranks

Lexical search helps with exact names, versions, and error codes. Dense search helps with paraphrases. Apply authorization filters to both candidate searches. Retrieve enough candidates from each, fuse ranks with Reciprocal Rank Fusion (RRF), then optionally rerank the strongest candidates. A reranker can improve precision within the set it receives. Evaluate candidate recall separately and tune by query type. [RRF in hybrid search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking)

<!-- learn:experiment -->

## Example · Fuse authorized rankings

Save as `app/retrieval.py` and run `uv run python -m app.retrieval`. In this tiny fixture both search methods return precomputed ranks over the full corpus. The application filters them before fusion. Configure real search backends to filter before taking their top candidates, and recheck access when loading source text.

<!-- learn:experiment rank-fusion -->

```python
# app/retrieval.py
from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass


@dataclass(frozen=True)
class Chunk:
    id: str
    tenant: str
    text: str
    url: str


CHUNKS = {
    "pagination": Chunk(
        "pagination",
        "docs",
        "Page cursors expire after 15 minutes.",
        "https://docs.example/api/pagination",
    ),
    "errors": Chunk(
        "errors",
        "docs",
        "CURSOR_EXPIRED means the cursor is too old.",
        "https://docs.example/api/errors",
    ),
    "overview": Chunk(
        "overview",
        "docs",
        "List endpoints support cursor pagination.",
        "https://docs.example/api",
    ),
    "internal": Chunk(
        "internal",
        "ops",
        "Internal diagnostics for cursor handling.",
        "https://ops.example/cursor",
    ),
}


def reciprocal_rank_fusion(
    rankings: Iterable[Iterable[str]], *, offset: int = 60
) -> list[str]:
    if offset < 1:
        raise ValueError("offset must be positive")
    scores: defaultdict[str, float] = defaultdict(float)
    for ranking in rankings:
        for rank, chunk_id in enumerate(dict.fromkeys(ranking), start=1):
            scores[chunk_id] += 1 / (offset + rank)
    return sorted(scores, key=lambda chunk_id: (-scores[chunk_id], chunk_id))


def retrieve(tenant: str, *, limit: int = 3) -> list[Chunk]:
    lexical = ("internal", "errors", "pagination")
    semantic = ("pagination", "internal", "overview", "errors")
    allowed = {chunk.id for chunk in CHUNKS.values() if chunk.tenant == tenant}
    rankings = [
        [chunk_id for chunk_id in rank if chunk_id in allowed]
        for rank in (lexical, semantic)
    ]
    return [CHUNKS[chunk_id] for chunk_id in reciprocal_rank_fusion(rankings)[:limit]]


if __name__ == "__main__":
    print([chunk.id for chunk in retrieve("docs")])
```

## Related lessons

- Compare hybrid ranking with a framework-based index that filters by access scope. [Retrieval and grounded generation](/learn/software-engineering/langchain-retrieval-and-rag)

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

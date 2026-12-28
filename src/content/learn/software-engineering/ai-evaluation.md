## Measure the components and the task

Build a versioned dataset with representative requests, expected outcomes, allowed sources or actions, and label provenance. Include exact identifiers, paraphrases, missing evidence, malformed model output, conflicting sources, tenant boundaries, and dependency failures. Keep a holdout for release decisions and slice results by meaningful groups such as language and query type.

- **Retrieval** Measure recall at the cutoff actually supplied to the model. Use rank-sensitive metrics such as MRR for first-hit tasks. Label no-answer cases separately and measure false retrieval or abstention as appropriate.
- **Answers** Check schema and citation validity deterministically. Assess whether claims are supported and whether abstention is appropriate. Measure task success independently of style.
- **Tools** Trace the chosen tool, normalized arguments, authorization decision, outcome, and side-effect count. A plausible final response can hide a bad intermediate action.
- **System** Compare p95 latency, timeout rate, and cost per successful task against the same workload.

Use human review to calibrate a model judge on representative disagreements and judge candidate versions blind to their labels. Freeze the scoring rubric, and report sample sizes and uncertainty for small slices. [LangSmith evaluation concepts](https://docs.langchain.com/langsmith/evaluation-concepts)

<!-- learn:experiment ai-evaluation -->

## Example · Test the application boundaries

Save as `tests/test_ai_engineering.py` and run `uv run python -m pytest -q`. The tests use fixtures to check contracts, authorization, retries, and persistence.

```python
# tests/test_ai_engineering.py
import asyncio
from dataclasses import replace
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.delivery import CacheScope, ResponseKey
from app.grounding import Citation, Reply, pack, render_evidence, resolve
from app.model_boundary import Route
from app.reliability import RetryableProviderError, retry, run_batch
from app.retrieval import reciprocal_rank_fusion, retrieve
from app.tools import Actor, Approval, DraftArgs, initialize, save_draft


def test_route_rejects_an_undeclared_field() -> None:
    with pytest.raises(ValidationError):
        Route.model_validate_json(
            '{"destination":"documentation","topic":"API pagination","permission":"editor"}'
        )


def test_retrieval_recall_and_scope() -> None:
    actual = [chunk.id for chunk in retrieve("docs", limit=2)]
    relevant = {"pagination", "errors"}
    assert len(set(actual) & relevant) / len(relevant) == 1
    assert {chunk.tenant for chunk in retrieve("ops")} == {"ops"}
    assert retrieve("unknown-tenant") == []


def test_duplicate_candidates_do_not_inflate_rank() -> None:
    assert reciprocal_rank_fusion([["b", "b", "a"], ["a"]]) == ["a", "b"]


@pytest.mark.parametrize(
    "source_id, quote",
    [
        ("internal", "Internal diagnostics for cursor handling."),
        ("pagination", "Cursors never expire."),
    ],
)
def test_citations_require_supplied_evidence_and_verbatim_spans(
    source_id: str, quote: str
) -> None:
    with pytest.raises(ValueError, match="exact span"):
        resolve(
            Reply(citation=Citation(source_id=source_id, quote=quote)), retrieve("docs")
        )


def test_evidence_budget_and_abstention() -> None:
    evidence = pack(retrieve("docs"), budget=2, count=lambda text: len(text.split()))
    assert evidence == []
    assert render_evidence(evidence) == "[]"
    assert resolve(Reply(citation=None), evidence) is None


def test_approved_draft_write_is_idempotent(tmp_path: Path) -> None:
    db = tmp_path / "drafts.sqlite"
    initialize(db)
    actor = Actor("docs", "editor", can_draft=True)
    args = DraftArgs(page="pagination", text="Clarify cursor expiry.")
    approval = Approval("docs", "editor", "op-1", "save_draft", args)
    first = save_draft(db, actor, args.model_dump(), approval)
    assert save_draft(db, actor, args.model_dump(), approval) == first

    with pytest.raises(PermissionError):
        save_draft(db, replace(actor, can_draft=False), args.model_dump(), approval)
    with pytest.raises(PermissionError):
        save_draft(db, replace(actor, tenant="ops"), args.model_dump(), approval)

    changed = DraftArgs(page="pagination", text="Clarify quota limits.")
    with pytest.raises(PermissionError):
        save_draft(db, actor, changed.model_dump(), approval)
    with pytest.raises(ValueError, match="operation ID"):
        save_draft(db, actor, changed.model_dump(), replace(approval, args=changed))


def test_cache_key_changes_when_access_changes() -> None:
    north = ResponseKey(
        CacheScope("docs", "editor", "acl-1"), "pipeline-1", "index-1", "Cursors?"
    )
    assert north != replace(north, scope=replace(north.scope, tenant="ops"))
    assert north != replace(north, scope=replace(north.scope, acl_revision="acl-2"))


def test_workers_bound_concurrency_and_preserve_order() -> None:
    async def scenario() -> None:
        active = 0
        peak = 0

        async def work(value: int) -> int:
            nonlocal active, peak
            active += 1
            peak = max(peak, active)
            await asyncio.sleep(0)
            active -= 1
            return value * 2

        assert await run_batch(range(6), work, workers=2, deadline=2) == [
            0,
            2,
            4,
            6,
            8,
            10,
        ]
        assert peak == 2

    asyncio.run(scenario())


def test_retry_and_batch_deadline() -> None:
    async def scenario() -> None:
        attempts = 0

        async def transient() -> str:
            nonlocal attempts
            attempts += 1
            if attempts == 1:
                raise RetryableProviderError(retry_after=0)
            return "ok"

        async def throttled(_: int) -> str:
            raise RetryableProviderError(retry_after=10)

        assert await retry(transient) == "ok"
        assert attempts == 2
        with pytest.raises(TimeoutError):
            await run_batch([1], throttled, workers=1, deadline=0.1)

    asyncio.run(scenario())
```

## Related lessons

- Compare the tests for scripted agents, retrieval and API responses. [Tests and evaluation](/learn/software-engineering/langchain-tests-and-evaluation)

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

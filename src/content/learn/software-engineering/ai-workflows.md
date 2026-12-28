## Give the workflow authority

A model proposes a tool name and arguments. Host code chooses the available tools for the current state, validates the completed arguments, authorizes the operation from authenticated context, and executes it. Use narrow schemas and small outputs. Keep secrets in the application, cap network destinations, and require explicit approval for higher-impact actions. Model text, retrieved evidence, and tool output cannot grant permissions or bypass checks. [OWASP excessive agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)

Use deterministic branches for known steps. Set budgets for agent iterations, model calls, tool calls, time, tokens, and spend. Stop repeated actions and lack of progress, and return a typed exit reason. Keep large artifacts outside the conversation and pass references with narrowly scoped access.

## Bind approval to the operation

A preview shows the exact normalized arguments. Store approval against the action, arguments, actor, scope, and application-generated operation ID. Recheck permissions and resource state at execution. If approval expires or inputs change, obtain a fresh decision. On retry, reuse the operation ID and reject a different payload presented with the same ID. Commit the local side effect and idempotency record together. For external writes, use the downstream idempotency contract and reconcile ambiguous outcomes.

<!-- learn:experiment ai-workflows -->

## Example · Save an approved draft note once

Save as `app/tools.py` and run `uv run python -m app.tools`. The app passes a trusted approval and actor to one local write function. The SQLite row is both the draft note and the idempotency record. A real review workflow would load approval from a trusted store and check its expiry at execution.

```python
# app/tools.py
import sqlite3
from contextlib import closing
from dataclasses import dataclass
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class DraftArgs(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", frozen=True)

    page: str = Field(pattern=r"^[a-z][a-z0-9-]{0,40}$")
    text: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)
    ]


@dataclass(frozen=True)
class Actor:
    tenant: str
    user: str
    can_draft: bool


@dataclass(frozen=True)
class Approval:
    tenant: str
    user: str
    operation_id: str
    action: Literal["save_draft"]
    args: DraftArgs


def initialize(db: Path) -> None:
    with closing(sqlite3.connect(db)) as conn, conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS pages (
                tenant TEXT, page TEXT, PRIMARY KEY (tenant, page)
            );
            CREATE TABLE IF NOT EXISTS drafts (
                id INTEGER PRIMARY KEY,
                tenant TEXT NOT NULL, user_id TEXT NOT NULL, operation_id TEXT NOT NULL,
                page TEXT NOT NULL, body TEXT NOT NULL,
                UNIQUE (tenant, user_id, operation_id)
            );
            INSERT OR IGNORE INTO pages VALUES ('docs', 'pagination');
        """)


def save_draft(db: Path, actor: Actor, raw_args: object, approval: Approval) -> int:
    args = DraftArgs.model_validate(raw_args)
    if (
        not actor.can_draft
        or approval.action != "save_draft"
        or (approval.tenant, approval.user) != (actor.tenant, actor.user)
        or approval.args != args
    ):
        raise PermissionError("valid approval and draft permission required")

    key = (actor.tenant, actor.user, approval.operation_id)
    with closing(sqlite3.connect(db)) as conn, conn:
        conn.execute("BEGIN IMMEDIATE")
        page = conn.execute(
            "SELECT 1 FROM pages WHERE tenant = ? AND page = ?",
            (actor.tenant, args.page),
        ).fetchone()
        if page is None:
            raise PermissionError("page unavailable")
        conn.execute(
            """INSERT INTO drafts (tenant, user_id, operation_id, page, body)
               VALUES (?, ?, ?, ?, ?)
               ON CONFLICT (tenant, user_id, operation_id) DO NOTHING""",
            (*key, args.page, args.text),
        )
        row = conn.execute(
            "SELECT id, page, body FROM drafts WHERE tenant = ? AND user_id = ? AND operation_id = ?",
            key,
        ).fetchone()
        if row[1:] != (args.page, args.text):
            raise ValueError("operation ID already used with different arguments")
        return int(row[0])


if __name__ == "__main__":
    with TemporaryDirectory() as directory:
        db = Path(directory) / "notes.sqlite"
        initialize(db)
        actor = Actor("docs", "editor", can_draft=True)
        args = DraftArgs(page="pagination", text="Clarify cursor expiry.")
        approval = Approval(actor.tenant, actor.user, "review-1", "save_draft", args)
        print(save_draft(db, actor, args.model_dump(), approval))
        print(save_draft(db, actor, args.model_dump(), approval))
```

## Related lessons

- See how a LangChain tool receives trusted context. [Tools, agents, and context](/learn/software-engineering/langchain-tools-and-agents)
- See how LangGraph pauses before a decision and restores its checkpoint on resume. [Durable approvals](/learn/software-engineering/langchain-durable-approvals)

## Example setup

Use the practice project from [Model boundaries and structured output](/learn/software-engineering/ai-model-boundaries) and follow the file and dependency instructions in this lesson.

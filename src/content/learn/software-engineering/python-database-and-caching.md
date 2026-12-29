## Keep the transaction at the use-case boundary

Create an engine and pool per worker, then create a session per unit of work. A SQLAlchemy `Session` or `AsyncSession` represents mutable transaction state. Give concurrent tasks their own sessions. Use a transaction context so successful work commits and exceptions roll back. Place the commit where errors can still be translated into a response. Avoid holding a transaction while awaiting unrelated network calls. Use database constraints for invariants and bound query values through the driver or ORM. [SQLAlchemy transactions](https://docs.sqlalchemy.org/en/21/orm/session_transaction.html) · [SQLAlchemy async sessions](https://docs.sqlalchemy.org/en/21/orm/extensions/asyncio.html#using-asyncsession-with-concurrent-tasks)

Pool size multiplies by process count and replica count. Track time spent waiting for a connection separately from query latency. Look for N+1 queries, inspect execution plans, and test with realistic table sizes before adding indexes. For schema changes, apply a migration in a deployment step. `create_all()` is enough for the scratch database below.

<!-- learn:experiment python-database-and-caching -->

## Cache for a defined freshness window

Cache-aside reads from the cache, loads on a miss, and stores the result with a TTL. Include tenant, authorization scope, and query shape in a cache key if they affect the result. Invalidate after a committed write and decide what to do if invalidation fails. A shared cache such as Redis coordinates data across processes. Local caches have low latency but each worker sees its own values. For hot keys, coalesce concurrent misses or stagger expirations. Distinguish stale data that is acceptable for a display from state that must come from the authoritative store.

<!-- learn:experiment cache-window -->

## Example · Roll back a batch on a constraint violation

Save as `app/transactions.py` and run `uv run python -m app.transactions`. It uses SQLAlchemy 2.x and a disposable SQLite database. The second batch includes a repeated slug. Both rows in that batch roll back. Use a synchronous driver in a synchronous route or move to an async driver and `AsyncSession` for async request handlers.

```python
# app/transactions.py
from sqlalchemy import String, create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker


class Base(DeclarativeBase):
    pass


class Item(Base):
    __tablename__ = "items"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    title: Mapped[str] = mapped_column(String(120))


def main() -> None:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    sessions = sessionmaker(engine)
    try:
        Base.metadata.create_all(engine)
        with sessions.begin() as session:
            session.add(Item(slug="fastapi", title="FastAPI"))

        try:
            with sessions.begin() as session:
                session.add_all(
                    [
                        Item(slug="uv", title="uv"),
                        Item(slug="fastapi", title="Duplicate example"),
                    ]
                )
        except IntegrityError:
            print("Duplicate slug. The entire batch rolled back.")

        with sessions() as session:
            slugs = session.scalars(select(Item.slug).order_by(Item.id)).all()
            print(f"Committed slugs: {list(slugs)}")
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
```

## Related lessons

- [Databases and caching](/learn/software-engineering/node-databases-and-caching) to compare atomic writes in the Node.js SQLite example.

## Example setup

Use the practice project from [Python, uv, and configuration](/learn/software-engineering/python-python-and-uv) and follow the file and dependency instructions in this lesson.

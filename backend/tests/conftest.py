"""
GovAI Nexus — Pytest configuration with test-database isolation.

ISOLATION STRATEGY
==================
pytest_configure() runs before any test module is imported (before collection).
Setting DATABASE_URL here ensures that every subsequent import of
backend.app.core.config  →  backend.app.database.session  →  backend.app.main
all resolve to the ISOLATED test database, never the development database.

The test database is a fresh SQLite file at backend/data/govai_nexus_test.db.
Tables are created once per session via Base.metadata.create_all.
Master-data is seeded once per session via run_seed() (idempotent).
The test file is NOT deleted after the session so failures can be inspected,
but it is recreated (all tables dropped and rebuilt) at the START of each
session so the previous session's test data does not bleed in.
"""

import asyncio
import os
import pathlib
import pytest


# ---------------------------------------------------------------------------
# Step 1 — Override DATABASE_URL BEFORE any app module is imported.
# pytest_configure is the earliest hook in pytest, guaranteed to run before
# collection (which imports test modules, which import backend.app.main).
# ---------------------------------------------------------------------------
# Anchor the test DB to backend/data/ so the path is identical no matter which
# directory pytest is invoked from (a relative path created backend/backend/data/).
_BACKEND_DIR = pathlib.Path(__file__).resolve().parent.parent
_TEST_DB_PATH = _BACKEND_DIR / "data" / "govai_nexus_test.db"
_TEST_DB_URL = f"sqlite+aiosqlite:///{_TEST_DB_PATH.as_posix()}"


def pytest_configure(config):
    """Point the application at the isolated test database."""
    os.environ["DATABASE_URL"] = _TEST_DB_URL


# ---------------------------------------------------------------------------
# Step 2 — Session-scoped setup: create tables + seed master data.
# This runs ONCE per test session, before the first test.
# ---------------------------------------------------------------------------

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """
    Create tables and seed master data into the test database.
    Runs once at session start; yields; nothing to tear down
    (keeping the file aids post-mortem inspection).

    SAFETY: Aborts immediately if the configured DATABASE_URL resolves to
    the development database path, preventing accidental data loss.
    """
    # Fail fast: refuse to drop_all against the dev database.
    _configured_url = os.environ.get("DATABASE_URL", "")
    _dev_db_name = "govai_nexus.db"
    _test_db_name = "govai_nexus_test.db"
    assert _test_db_name in _configured_url, (
        f"SAFETY ABORT: DATABASE_URL '{_configured_url}' does not point to the "
        f"isolated test database (expected '{_test_db_name}'). "
        "Tests must not run against the development database."
    )
    assert _dev_db_name not in _configured_url or _test_db_name in _configured_url, (
        f"SAFETY ABORT: DATABASE_URL '{_configured_url}' appears to point to the "
        f"development database '{_dev_db_name}'."
    )

    async def _bootstrap():
        # Import AFTER pytest_configure has set DATABASE_URL so the engine
        # is bound to the test DB, not the development DB.
        from backend.app.database.session import engine
        from backend.app.database.models import Base
        from backend.app.database.init_db import create_all_tables
        from backend.app.database.seed_master_data import run_seed

        # Drop all tables first so each test session starts completely clean.
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)

        # Recreate all tables from the current model definitions.
        await create_all_tables()

        # Seed reference / master data (idempotent — safe to call multiple times).
        await run_seed()

    asyncio.get_event_loop_policy().new_event_loop().run_until_complete(_bootstrap())
    yield

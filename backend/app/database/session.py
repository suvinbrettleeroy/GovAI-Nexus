"""
GovAI Nexus - Database Session & Connection Management
Supports both SQLite (default, zero-config dev) and PostgreSQL (production).
Engine parameters are automatically selected based on the configured DATABASE_URL.
"""
import pathlib
from typing import AsyncGenerator

from sqlalchemy import event, text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import StaticPool

from backend.app.core.config import settings

_url = settings.async_database_url
_is_sqlite = settings.is_sqlite

# ---------------------------------------------------------------------------
# Ensure the SQLite data directory exists before the engine is created
# ---------------------------------------------------------------------------
if _is_sqlite:
    _db_path = _url.replace("sqlite+aiosqlite:///", "").replace("sqlite:///", "")
    pathlib.Path(_db_path).parent.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# Engine — SQLite uses StaticPool; PostgreSQL uses full connection pooling
# ---------------------------------------------------------------------------
if _is_sqlite:
    engine = create_async_engine(
        _url,
        echo=settings.DATABASE_ECHO,
        future=True,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    @event.listens_for(engine.sync_engine, "connect")
    def _set_sqlite_pragmas(dbapi_conn, _):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.close()

else:
    engine = create_async_engine(
        _url,
        echo=settings.DATABASE_ECHO,
        future=True,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20,
        pool_recycle=1800,
        pool_timeout=30,
    )

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency: yields one async DB session per request."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            try:
                await session.rollback()
            except Exception:
                pass
            raise
        finally:
            await session.close()


async def check_db_connection() -> bool:
    """Returns True if the database is reachable. Used by health-check endpoints."""
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False

"""
GovAI Nexus - Database Initialization Utility
Creates all tables from SQLAlchemy models. For PostgreSQL, also enables
the pgvector and pg_trgm extensions required for semantic search.
Used only for development bootstrapping; production uses Alembic migrations.

Usage:
    python backend/app/database/init_db.py
"""
import asyncio
import logging

from sqlalchemy import text

from backend.app.core.config import settings
from backend.app.database.session import engine
from backend.app.database.models import Base

logger = logging.getLogger(__name__)


async def create_postgresql_extensions() -> None:
    """Enable PostgreSQL-specific extensions (pgvector, pg_trgm). Skipped for SQLite."""
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS pg_trgm"))
    logger.info("pgvector and pg_trgm extensions enabled.")


async def create_all_tables() -> None:
    """Create all SQLAlchemy model tables if they do not already exist."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("All database tables created (or already exist).")


async def init_db() -> None:
    """Full database initialization: extensions (PostgreSQL only) + all tables."""
    logger.info(f"Initializing GovAI Nexus database ({settings.async_database_url.split('://')[0]})...")

    if not settings.is_sqlite:
        await create_postgresql_extensions()

    await create_all_tables()
    logger.info("Database initialization complete.")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(init_db())

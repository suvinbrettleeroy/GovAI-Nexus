"""
GovAI Nexus - FastAPI Shared Dependencies
Provides the async database session dependency used across all endpoints.
"""
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.database.session import AsyncSessionLocal


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            try:
                await session.rollback()
            except Exception:
                pass  # Rollback best-effort; session may never have connected
            raise

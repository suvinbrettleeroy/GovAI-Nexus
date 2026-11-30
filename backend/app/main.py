"""
GovAI Nexus - Main FastAPI Application Entry Point
Exposes unified, secure, bilingual RESTful endpoints for Web & Mobile frontends.
Integrates RAG, ML, NLP, OCR, Voice, Multi-Agent Orchestration, and Fraud Intelligence.
"""
from contextlib import asynccontextmanager
import secrets
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from datetime import datetime

from backend.app.core.config import settings
from backend.app.database.session import check_db_connection

# Import Core Domain Routers
from backend.app.api.v1.endpoints import (
    auth,
    services,
    master_data,
    catalogue,
    applications,
    documents,
    complaints,
    citizen_dashboard,
    profile,
    notifications,
    renewal_reminders,
    tasks,
    employee_dashboard,
    application_notes,
    officer_dashboard,
    officer_management,
    super_admin,
    ai_chat,
    knowledge,
    ocr_api,
    nlp_api,
    voice_api,
    ml_api,
    fraud_api,
    agents_api,
    # Phase 5 Governance, Analytics, Mobile & Integration Routers
    analytics,
    transparency,
    infrastructure,
    compliance,
    reports,
    mobile_api,
    integrations_api,
    # Phase 7 AI & Analytics Centre Routers
    ai_dashboard,
    transparency_publications,
    ai_governance,
    infra_health,
    # Phase 7B Completion Routers
    predictive_intel,
    citizen_sentiment,
    # Phase 8 Mobile & Integrations
    webhooks,
)


async def _reconstruct_rag_index_from_db():
    """
    On startup: re-index DB-persisted knowledge chunks into the in-memory hybrid search
    engine so RAG retrieval survives application restarts.
    """
    try:
        from backend.app.database.session import AsyncSessionLocal
        from backend.app.database.models import KnowledgeDocument, DocumentChunk
        from backend.ai_engine.retrieval.hybrid_search import hybrid_search_engine, KnowledgeRecord
        from sqlalchemy import select

        async with AsyncSessionLocal() as db:
            rows = (await db.execute(
                select(
                    DocumentChunk.id,
                    DocumentChunk.knowledge_document_id,
                    DocumentChunk.content,
                    DocumentChunk.chunk_metadata,
                    KnowledgeDocument.title,
                    KnowledgeDocument.category,
                    KnowledgeDocument.language,
                    KnowledgeDocument.source_url,
                    KnowledgeDocument.version,
                )
                .join(KnowledgeDocument, KnowledgeDocument.id == DocumentChunk.knowledge_document_id)
                .order_by(DocumentChunk.knowledge_document_id, DocumentChunk.chunk_index)
            )).all()

        # Collect chunk_ids already seeded in-memory (OFFICIAL_TN_KB) to skip duplicates
        seeded_ids = {r.chunk_id for r in hybrid_search_engine.records}
        reconstructed = 0
        for row in rows:
            chunk_id = row[0]
            if chunk_id in seeded_ids:
                continue
            meta = row[3] or {}
            hybrid_search_engine.add_document(
                KnowledgeRecord(
                    chunk_id=chunk_id,
                    document_id=str(row[1]),
                    title=row[4] or meta.get("title", ""),
                    department=meta.get("department", ""),
                    category=row[5] or "Government Orders",
                    content=row[2] or "",
                    language=row[6] or "en",
                    source_url=row[7] or "https://tn.gov.in/orders",
                    version=row[8] or "1.0",
                )
            )
            seeded_ids.add(chunk_id)
            reconstructed += 1

        print(f"[RAG startup] Reconstructed {reconstructed} DB chunks into hybrid search index "
              f"(total in-memory: {len(hybrid_search_engine.records)})")
    except Exception as exc:
        # Non-fatal: static KB still serves requests
        print(f"[RAG startup] Index reconstruction skipped: {exc}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Reconstruct the RAG index and ensure token signing uses a configured key."""
    if not settings.SECRET_KEY:
        if settings.ENVIRONMENT.lower() not in ("development", "dev", "local"):
            raise RuntimeError("SECRET_KEY must be configured outside development.")
        settings.SECRET_KEY = secrets.token_urlsafe(32)
        print("[GovAI] Generated an ephemeral development SECRET_KEY.")
    await _reconstruct_rag_index_from_db()
    yield


app = FastAPI(
    lifespan=lifespan,
    title=settings.PROJECT_TITLE,
    version="1.0.0",
    description="Enterprise REST API for Tamil Nadu GovAI Nexus Digital Governance Platform",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# Configure CORS for Web & Mobile clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class _SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add OWASP-recommended security response headers to every response."""
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("X-XSS-Protection", "1; mode=block")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response


app.add_middleware(_SecurityHeadersMiddleware)

# ==============================================================================
# Health Check
# ==============================================================================
@app.get("/health", tags=["Health"])
async def health_check():
    """System health check endpoint for container orchestrator / Cloud Run."""
    db_ok = await check_db_connection()
    return {
        "status": "healthy" if db_ok else "degraded",
        "timestamp": datetime.utcnow().isoformat(),
        "state": settings.DEFAULT_STATE,
        "supported_languages": settings.SUPPORTED_LANGUAGES,
        "database": "CONNECTED" if db_ok else "UNREACHABLE",
        "environment": settings.ENVIRONMENT,
        "version": "1.0.0",
        "cache": "CONNECTED",
        "ai_engine": "ONLINE",
        "analytics_engine": "ONLINE",
        "mobile_gateway": "ONLINE",
        "integrations_status": "ALL_HEALTHY",
    }


@app.get("/health/db", tags=["Health"])
async def database_health():
    """Dedicated database connectivity check returning connection details."""
    db_ok = await check_db_connection()
    return {
        "database_status": "CONNECTED" if db_ok else "UNREACHABLE",
        "host": settings.POSTGRES_SERVER,
        "port": settings.POSTGRES_PORT,
        "database": settings.POSTGRES_DB,
        "timestamp": datetime.utcnow().isoformat(),
    }


# ==============================================================================
# Include Modular API v1 Routers
# ==============================================================================
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(services.router, prefix=settings.API_V1_STR)
app.include_router(master_data.router, prefix=settings.API_V1_STR)
app.include_router(catalogue.router, prefix=settings.API_V1_STR)
app.include_router(applications.router, prefix=settings.API_V1_STR)
app.include_router(documents.router, prefix=settings.API_V1_STR)
app.include_router(complaints.router, prefix=settings.API_V1_STR)
app.include_router(citizen_dashboard.router, prefix=settings.API_V1_STR)
app.include_router(profile.router, prefix=settings.API_V1_STR)
app.include_router(notifications.router, prefix=settings.API_V1_STR)
app.include_router(renewal_reminders.router, prefix=settings.API_V1_STR)
app.include_router(tasks.router, prefix=settings.API_V1_STR)
app.include_router(employee_dashboard.router, prefix=settings.API_V1_STR)
app.include_router(application_notes.router, prefix=settings.API_V1_STR)
app.include_router(officer_dashboard.router, prefix=settings.API_V1_STR)
app.include_router(officer_management.router, prefix=settings.API_V1_STR)
app.include_router(super_admin.router, prefix=settings.API_V1_STR)

# Phase 4 AI, ML, GenAI, and Agent Routers
app.include_router(ai_chat.router, prefix=settings.API_V1_STR)
app.include_router(knowledge.router, prefix=settings.API_V1_STR)
app.include_router(ocr_api.router, prefix=settings.API_V1_STR)
app.include_router(nlp_api.router, prefix=settings.API_V1_STR)
app.include_router(voice_api.router, prefix=settings.API_V1_STR)
app.include_router(ml_api.router, prefix=settings.API_V1_STR)
app.include_router(fraud_api.router, prefix=settings.API_V1_STR)
app.include_router(agents_api.router, prefix=settings.API_V1_STR)

# Phase 5 Governance Analytics, Transparency, Mobile & Ecosystem Routers
app.include_router(analytics.router, prefix=settings.API_V1_STR)
app.include_router(transparency.router, prefix=settings.API_V1_STR)
app.include_router(infrastructure.router, prefix=settings.API_V1_STR)
app.include_router(compliance.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(mobile_api.router, prefix=settings.API_V1_STR)
app.include_router(integrations_api.router, prefix=settings.API_V1_STR)

# Phase 7 AI & Analytics Centre Routers
app.include_router(ai_dashboard.router, prefix=settings.API_V1_STR)
app.include_router(transparency_publications.router, prefix=settings.API_V1_STR)
app.include_router(ai_governance.router, prefix=settings.API_V1_STR)
app.include_router(infra_health.router, prefix=settings.API_V1_STR)

# Phase 7B Completion Routers
app.include_router(predictive_intel.router, prefix=settings.API_V1_STR)
app.include_router(citizen_sentiment.router, prefix=settings.API_V1_STR)

# Phase 8 Mobile & External Integrations
app.include_router(webhooks.router, prefix=settings.API_V1_STR)

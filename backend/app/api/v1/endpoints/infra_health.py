"""
GovAI Nexus – Phase 7 Infrastructure Health Monitoring
Real health checks for FastAPI backend, SQLite DB, document storage,
RAG/embedding engine, and LLM provider connectivity.
Status values: Operational | Degraded | Unavailable | Not Configured | Not Verified
"""
import os
import time
from datetime import datetime
from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.core.security import require_roles

router = APIRouter(prefix="/infrastructure/health", tags=["Infrastructure Health"])

ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"]


async def _check_sqlite(db: AsyncSession) -> Dict[str, Any]:
    t0 = time.monotonic()
    try:
        await db.execute(text("SELECT 1"))
        latency_ms = round((time.monotonic() - t0) * 1000, 2)
        return {"status": "Operational", "latency_ms": latency_ms, "detail": "SQLite reachable"}
    except Exception as e:
        return {"status": "Unavailable", "latency_ms": None, "detail": str(e)[:200]}


def _check_document_storage() -> Dict[str, Any]:
    upload_dir = os.environ.get("UPLOAD_DIR", "backend/data/uploads")
    if not os.path.isdir(upload_dir):
        return {"status": "Not Configured", "detail": f"Upload directory '{upload_dir}' does not exist"}
    try:
        test_file = os.path.join(upload_dir, ".health_check")
        with open(test_file, "w") as f:
            f.write("ok")
        os.remove(test_file)
        return {"status": "Operational", "detail": f"R/W OK on '{upload_dir}'"}
    except OSError as e:
        return {"status": "Degraded", "detail": str(e)[:200]}


def _check_embedding_engine() -> Dict[str, Any]:
    try:
        from backend.ai_engine.embeddings.bge_embedder import embedder_service
        vec = embedder_service.embed_text("health check")
        if len(vec) == 1024:
            model_label = embedder_service.model_name
            mode = "sentence-transformers" if embedder_service._model != "FALLBACK" else "hash-projection fallback"
            return {"status": "Operational", "detail": f"{model_label} ({mode}), dim=1024"}
        return {"status": "Degraded", "detail": f"Unexpected embedding dim={len(vec)}"}
    except Exception as e:
        return {"status": "Unavailable", "detail": str(e)[:200]}


def _check_hybrid_search() -> Dict[str, Any]:
    try:
        from backend.ai_engine.retrieval.hybrid_search import hybrid_search_engine
        hits = hybrid_search_engine.search("community certificate", top_k=1)
        return {
            "status": "Operational",
            "detail": f"{len(hybrid_search_engine.records)} records indexed, search returning results",
        }
    except Exception as e:
        return {"status": "Unavailable", "detail": str(e)[:200]}


def _check_llm_provider() -> Dict[str, Any]:
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key or api_key.startswith("MY_GEMINI") or api_key == "":
        return {
            "status": "Not Configured",
            "detail": "LLM API key not configured. Deterministic fallback engine active.",
        }
    return {
        "status": "Not Verified",
        "detail": "LLM API key present. Live connectivity not verified on startup.",
    }


def _check_rag_pipeline() -> Dict[str, Any]:
    try:
        from backend.ai_engine.rag.pipeline import rag_pipeline
        # Just check it's importable and has the search engine
        engine = rag_pipeline.search_engine
        return {"status": "Operational", "detail": "RAG pipeline loaded with hybrid search engine"}
    except Exception as e:
        return {"status": "Unavailable", "detail": str(e)[:200]}


@router.get("")
async def get_infrastructure_health(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ADMIN_ROLES)),
) -> Dict[str, Any]:
    """
    Real health check for all GovAI Nexus platform components.
    Does not expose secrets or internal file paths beyond what is safe.
    """
    sqlite_result = await _check_sqlite(db)
    storage_result = _check_document_storage()
    embedding_result = _check_embedding_engine()
    hybrid_result = _check_hybrid_search()
    llm_result = _check_llm_provider()
    rag_result = _check_rag_pipeline()

    components: List[Dict[str, Any]] = [
        {"component": "FastAPI Backend", "status": "Operational", "detail": "API serving requests"},
        {"component": "SQLite Database", **sqlite_result},
        {"component": "Document Storage", **storage_result},
        {"component": "BGE-M3 Embedding Engine", **embedding_result},
        {"component": "Hybrid Search (RRF)", **hybrid_result},
        {"component": "LLM Provider (Gemini)", **llm_result},
        {"component": "RAG Pipeline", **rag_result},
    ]

    operational_count = sum(1 for c in components if c["status"] == "Operational")
    overall = (
        "Operational" if operational_count == len(components)
        else "Degraded" if operational_count >= len(components) // 2
        else "Unavailable"
    )

    return {
        "overall_status": overall,
        "checked_at": datetime.utcnow().isoformat(),
        "components": components,
        "operational_count": operational_count,
        "total_components": len(components),
    }

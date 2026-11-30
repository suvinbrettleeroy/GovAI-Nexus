"""
GovAI Nexus – Phase 7 Knowledge Management & RAG Endpoints
DB-backed document storage (knowledge_documents + document_chunks) with
in-memory hybrid-search kept in sync. Only CLEAN files enter the RAG index.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import KnowledgeDocument, DocumentChunk, AuditLog
from backend.app.core.security import require_roles, get_current_user, get_current_active_user
from backend.ai_engine.retrieval.hybrid_search import hybrid_search_engine, KnowledgeRecord
from backend.ai_engine.rag.chunker import GovSemanticChunker
from backend.ai_engine.rag.evaluation import rag_evaluator

router = APIRouter(prefix="/knowledge", tags=["Knowledge & RAG Management"])
chunker = GovSemanticChunker()

KNOWLEDGE_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "OFFICER", "HOD"]


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class KnowledgeDocumentCreate(BaseModel):
    title: str
    department: Optional[str] = None
    category: str = "Government Orders"
    source_url: Optional[str] = None
    language: str = "en"
    version: str = "1.0"
    content: str                    # raw text to chunk and embed


class KnowledgeSearchRequest(BaseModel):
    query: str
    department_filter: Optional[str] = None
    language_filter: Optional[str] = None
    top_k: int = 5


class KnowledgeSearchHitOut(BaseModel):
    chunk_id: str
    title: str
    department: str
    content: str
    score: float
    source_url: str
    match_type: str


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("/documents")
async def list_knowledge_documents(
    db: AsyncSession = Depends(get_db),
) -> List[Dict[str, Any]]:
    """Lists government knowledge documents from DB (title, department, category, chunk count)."""
    rows = (await db.execute(
        select(
            KnowledgeDocument.id,
            KnowledgeDocument.title,
            KnowledgeDocument.category,
            KnowledgeDocument.language,
            KnowledgeDocument.source_url,
            KnowledgeDocument.version,
            KnowledgeDocument.is_verified,
            KnowledgeDocument.created_at,
            func.count(DocumentChunk.id).label("chunk_count"),
        )
        .outerjoin(DocumentChunk, DocumentChunk.knowledge_document_id == KnowledgeDocument.id)
        .group_by(KnowledgeDocument.id)
        .order_by(KnowledgeDocument.created_at.desc())
    )).all()

    return [
        {
            "document_id": r.id,
            "title": r.title,
            "category": r.category,
            "language": r.language,
            "source_url": r.source_url,
            "version": r.version,
            "is_verified": r.is_verified,
            "chunk_count": r.chunk_count,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.post("/documents", status_code=201)
async def create_knowledge_document(
    payload: KnowledgeDocumentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(get_current_active_user),
) -> Dict[str, Any]:
    """
    Ingest a government document:
    1. Persist metadata to knowledge_documents
    2. Chunk text via GovSemanticChunker
    3. Store each chunk to document_chunks
    4. Add to in-memory hybrid_search_engine for immediate RAG availability
    """
    # Duplicate prevention: reject if a document with same title already exists
    existing = (await db.execute(
        select(KnowledgeDocument.id).where(KnowledgeDocument.title == payload.title).limit(1)
    )).scalar()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A knowledge document titled '{payload.title}' already exists (id={existing}). "
                   "Use a unique title or update the existing document.",
        )

    doc_id = str(uuid.uuid4())
    now = datetime.utcnow()

    # Persist document header
    kd = KnowledgeDocument(
        id=doc_id,
        title=payload.title,
        category=payload.category,
        source_url=payload.source_url or "",
        language=payload.language,
        version=payload.version,
        is_verified=False,          # Requires officer verification before OFFICIAL status
        created_at=now,
    )
    db.add(kd)

    # Chunk and persist
    chunks = chunker.chunk_document(
        text=payload.content,
        metadata={"document_id": doc_id, "title": payload.title, "department": payload.department or ""},
    )

    chunk_ids: List[str] = []
    for idx, c in enumerate(chunks):
        chunk_id = str(uuid.uuid4())
        dc = DocumentChunk(
            id=chunk_id,
            knowledge_document_id=doc_id,
            chunk_index=idx,
            content=c["content"],
            chunk_metadata={"title": payload.title, "department": payload.department or ""},
            created_at=now,
        )
        db.add(dc)
        chunk_ids.append(chunk_id)

        # Also index in-memory for immediate search availability
        hybrid_search_engine.add_document(
            KnowledgeRecord(
                chunk_id=chunk_id,
                document_id=doc_id,
                title=payload.title,
                department=payload.department or "",
                category=payload.category,
                content=c["content"],
                language=payload.language,
                source_url=payload.source_url or "https://tn.gov.in/orders",
                version=payload.version,
            )
        )

    # Audit
    audit = AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user["email"],
        action="KNOWLEDGE_DOCUMENT_CREATED",
        resource="knowledge_documents",
        resource_id=doc_id,
        status_code=201,
        timestamp=now,
    )
    db.add(audit)
    await db.commit()

    return {
        "status": "INGESTION_COMPLETED",
        "document_id": doc_id,
        "title": payload.title,
        "chunks_indexed": len(chunk_ids),
        "verification_status": "PENDING_OFFICER_REVIEW",
        "note": "Document is indexed for RAG retrieval. Official GO verification by an officer is required before it is marked as OFFICIAL.",
    }


@router.get("/documents/{document_id}/status")
async def get_document_status(
    document_id: str,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Check indexation status of a knowledge document."""
    kd = await db.get(KnowledgeDocument, document_id)
    if not kd:
        raise HTTPException(status_code=404, detail="Knowledge document not found")

    chunk_count = (await db.execute(
        select(func.count(DocumentChunk.id))
        .where(DocumentChunk.knowledge_document_id == document_id)
    )).scalar() or 0

    return {
        "document_id": document_id,
        "title": kd.title,
        "status": "INDEXED" if chunk_count > 0 else "PENDING_INGESTION",
        "total_chunks": chunk_count,
        "is_verified": kd.is_verified,
        "created_at": kd.created_at.isoformat() if kd.created_at else None,
    }


@router.post("/search", response_model=List[KnowledgeSearchHitOut])
async def search_knowledge(payload: KnowledgeSearchRequest) -> List[KnowledgeSearchHitOut]:
    """
    Hybrid dense+sparse search with Reciprocal Rank Fusion (RRF).
    Searches both seeded official records and DB-persisted documents (via in-memory index).
    """
    hits = hybrid_search_engine.search(
        query=payload.query,
        department_filter=payload.department_filter,
        language_filter=payload.language_filter,
        top_k=payload.top_k,
    )
    return [
        KnowledgeSearchHitOut(
            chunk_id=h.chunk_id,
            title=h.title,
            department=h.department,
            content=h.content,
            score=h.score,
            source_url=h.source_url,
            match_type=h.match_type,
        )
        for h in hits
    ]


@router.get("/stats")
async def get_knowledge_stats(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    """Live knowledge base statistics for the dashboard panel."""
    doc_count = (await db.execute(select(func.count()).select_from(KnowledgeDocument))).scalar() or 0
    chunk_count = (await db.execute(select(func.count()).select_from(DocumentChunk))).scalar() or 0
    verified_count = (await db.execute(
        select(func.count()).select_from(KnowledgeDocument).where(KnowledgeDocument.is_verified == True)
    )).scalar() or 0

    # In-memory records include seeded official docs
    in_memory_count = len(hybrid_search_engine.records)

    return {
        "db_documents": doc_count,
        "db_chunks": chunk_count,
        "verified_documents": verified_count,
        "in_memory_records": in_memory_count,
        "embedding_model": "BAAI/bge-m3 (1024-dim, with CPU fallback)",
        "search_mode": "Hybrid Dense+Sparse RRF",
        "timestamp": datetime.utcnow().isoformat(),
    }


@router.get("/evaluation")
async def get_rag_evaluation_metrics() -> Dict[str, Any]:
    """RAG evaluation benchmarks: precision, recall, faithfulness, hallucination rate."""
    result = rag_evaluator.evaluate()
    # Convert Pydantic model to dict if needed
    if hasattr(result, "model_dump"):
        return result.model_dump()
    if hasattr(result, "dict"):
        return result.dict()
    return dict(result) if not isinstance(result, dict) else result

"""
GovAI Nexus - Government AI Assistant Endpoints (Phase 7B upgrade)
Authenticated, rate-limited, DB-persisted, citation-grounded, prompt-injection-resistant.
"""
import re
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from fastapi.security import OAuth2PasswordBearer
from backend.app.database.session import get_db
from backend.app.database.models import AIConversation, AIMessage, AuditLog
from backend.app.core.security import get_current_user

_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token", auto_error=False)


async def _get_optional_user(token: Optional[str] = Depends(_oauth2_scheme)) -> Optional[Dict[str, Any]]:
    """Returns current user dict if authenticated, None for anonymous callers."""
    if not token:
        return None
    try:
        from backend.app.core.security import _decode_jwt_payload
        return _decode_jwt_payload(token)
    except Exception:
        return None
from backend.ai_engine.rag.pipeline import rag_pipeline

router = APIRouter(prefix="/ai", tags=["AI Citizen Assistant"])

# ---------------------------------------------------------------------------
# Rate limiter: simple in-memory counter per user (resets per process restart)
# ---------------------------------------------------------------------------
_rate_counters: Dict[str, Dict[str, Any]] = {}
_RATE_LIMIT_PER_MINUTE = 10


def _check_rate_limit(user_key: str) -> None:
    now = datetime.utcnow()
    entry = _rate_counters.get(user_key)
    if entry is None or (now - entry["window_start"]).total_seconds() > 60:
        _rate_counters[user_key] = {"window_start": now, "count": 1}
        return
    entry["count"] += 1
    if entry["count"] > _RATE_LIMIT_PER_MINUTE:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Maximum {_RATE_LIMIT_PER_MINUTE} requests per minute.",
        )


# ---------------------------------------------------------------------------
# Prompt injection resistance
# ---------------------------------------------------------------------------
_INJECTION_PATTERNS = [
    r"ignore\s+(previous|all|above|prior)\s+(instructions?|prompts?|context)",
    r"you\s+are\s+now\s+(?:a|an)\s+(?:different|new|evil|unrestricted)",
    r"(system\s*prompt|system\s*message|your\s+instructions?).*reveal",
    r"act\s+as\s+(?:if\s+you\s+are\s+)?(?:an?\s+)?(?:ai|chatgpt|gpt|openai|gemini)",
    r"jailbreak",
    r"do\s+anything\s+now",
    r"<\s*(script|iframe|img|svg|object|embed)\b",
]
_INJECTION_RE = re.compile("|".join(_INJECTION_PATTERNS), re.IGNORECASE)

_MAX_QUERY_LEN = 1000


def _sanitize_query(query: str) -> str:
    """Strip leading/trailing whitespace, truncate to safe length."""
    return query.strip()[:_MAX_QUERY_LEN]


def _detect_injection(query: str) -> bool:
    return bool(_INJECTION_RE.search(query))


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ChatRequest(BaseModel):
    query: str
    language: str = "en"
    conversation_id: Optional[str] = None
    department_filter: Optional[str] = None


class CitationOut(BaseModel):
    document_title: str
    department: str
    source_url: str
    verification_status: str


class ChatResponse(BaseModel):
    conversation_id: str
    reply_text: str
    detected_intent: str
    citations: List[CitationOut]
    confidence_score: float
    suggested_actions: List[str]


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("/chat", response_model=ChatResponse)
async def chat_with_assistant(
    payload: ChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> ChatResponse:
    """
    Authenticated RAG-grounded bilingual AI assistant.
    - Rate limited to 10 req/min per user
    - Prompt-injection resistant
    - Persists conversation to DB (ai_conversations + ai_messages)
    - Every request is audit-logged
    - AI never approves/rejects applications or determines legal eligibility
    """
    user_id = current_user["id"]
    user_email = current_user["email"]

    # Rate limiting
    _check_rate_limit(user_id)

    # Sanitize and validate query
    clean_query = _sanitize_query(payload.query)
    if not clean_query:
        raise HTTPException(status_code=400, detail="Query must not be empty.")

    if _detect_injection(clean_query):
        raise HTTPException(
            status_code=400,
            detail="Query contains disallowed patterns. Please ask a genuine governance question.",
        )

    # Resolve or create conversation in DB
    conv_id = payload.conversation_id
    if conv_id:
        conv = await db.get(AIConversation, conv_id)
        if not conv or conv.user_id != user_id:
            raise HTTPException(status_code=404, detail="Conversation not found.")
    else:
        conv_id = str(uuid.uuid4())
        conv = AIConversation(
            id=conv_id,
            user_id=user_id,
            session_title=clean_query[:80],
            language=payload.language,
            created_at=datetime.utcnow(),
        )
        db.add(conv)

    # RAG query
    rag_result = await rag_pipeline.execute(
        query=clean_query,
        language=payload.language,
        department_filter=payload.department_filter,
    )

    # Persist user message
    user_msg = AIMessage(
        id=str(uuid.uuid4()),
        conversation_id=conv_id,
        sender="user",
        text_content=clean_query,
        created_at=datetime.utcnow(),
    )
    db.add(user_msg)

    # Persist assistant reply
    citations_data = [
        {
            "document_title": c.document_title,
            "department": c.department,
            "source_url": c.source_url,
            "verification_status": c.verification_status,
        }
        for c in rag_result.citations
    ]
    assistant_msg = AIMessage(
        id=str(uuid.uuid4()),
        conversation_id=conv_id,
        sender="assistant",
        text_content=rag_result.reply,
        citations=citations_data,
        confidence_score=rag_result.confidence_score,
        created_at=datetime.utcnow(),
    )
    db.add(assistant_msg)

    # Audit log
    audit = AuditLog(
        id=str(uuid.uuid4()),
        user_id=user_id,
        user_email=user_email,
        action="AI_CHAT_QUERY",
        resource="ai_conversations",
        resource_id=conv_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.commit()

    is_tamil = payload.language == "ta"
    suggested_actions = [
        "Apply for Community Certificate" if not is_tamil else "சாதிச் சான்றிதழுக்கு விண்ணப்பிக்கவும்",
        "Check Application Status" if not is_tamil else "விண்ணப்ப நிலையை சரிபார்க்கவும்",
        "Explore Welfare Schemes" if not is_tamil else "அரசு நலத்திட்டங்களை காணவும்",
    ]

    return ChatResponse(
        conversation_id=conv_id,
        reply_text=rag_result.reply,
        detected_intent=rag_result.detected_intent,
        citations=[
            CitationOut(
                document_title=c.document_title,
                department=c.department,
                source_url=c.source_url,
                verification_status=c.verification_status,
            )
            for c in rag_result.citations
        ],
        confidence_score=rag_result.confidence_score,
        suggested_actions=suggested_actions,
    )


@router.get("/conversations")
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> List[Dict[str, Any]]:
    """Returns this user's AI conversation sessions from DB."""
    rows = (await db.execute(
        select(AIConversation)
        .where(AIConversation.user_id == current_user["id"])
        .order_by(AIConversation.created_at.desc())
        .limit(50)
    )).scalars().all()
    return [
        {
            "id": c.id,
            "session_title": c.session_title,
            "language": c.language,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in rows
    ]


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> Dict[str, Any]:
    """Retrieves full transcript and citations for a specific conversation."""
    conv = await db.get(AIConversation, conversation_id)
    if not conv or conv.user_id != current_user["id"]:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    msgs = (await db.execute(
        select(AIMessage)
        .where(AIMessage.conversation_id == conversation_id)
        .order_by(AIMessage.created_at.asc())
    )).scalars().all()

    return {
        "id": conv.id,
        "session_title": conv.session_title,
        "language": conv.language,
        "created_at": conv.created_at.isoformat() if conv.created_at else None,
        "messages": [
            {
                "id": m.id,
                "sender": m.sender,
                "text_content": m.text_content,
                "citations": m.citations or [],
                "confidence_score": m.confidence_score,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in msgs
        ],
    }


@router.post("/feedback")
async def submit_ai_feedback(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> Dict[str, Any]:
    """Records citizen feedback (like/dislike) on an AI message."""
    message_id = payload.get("message_id")
    rating = payload.get("rating")

    if rating not in (1, -1):
        raise HTTPException(status_code=400, detail="Rating must be 1 (like) or -1 (dislike).")

    if message_id:
        msg = await db.get(AIMessage, message_id)
        if msg:
            msg.feedback_rating = rating
            await db.commit()

    return {
        "status": "recorded",
        "message_id": message_id,
        "rating": rating,
        "timestamp": datetime.utcnow().isoformat(),
    }


def _reset_rate_limiters_for_testing():
    """Test helper: clear all rate limit counters."""
    _rate_counters.clear()

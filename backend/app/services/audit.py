"""
GovAI Nexus - Reusable Audit Logging Helper
Creates AuditLog rows via async SQLAlchemy sessions.

Security rules enforced here:
  - Passwords, tokens, OTPs and document content are never accepted as metadata.
  - Logging failures are caught and logged to stderr — they never raise to callers,
    preventing audit failures from blocking business operations (e.g., a failed
    login audit must not block the 401 response).

Usage:
    await write_audit(
        db=db,
        action="DOCUMENT_UPLOAD",
        resource="ApplicationDocument",
        resource_id=doc_id,
        user_id=current_user["id"],
        user_email=current_user["email"],
        ip_address=client_ip,
        status_code=201,
        metadata={"filename": safe_name, "size_bytes": size},
    )
"""
import logging
import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

# Fields that must NEVER appear in audit metadata
_REDACTED_KEYS = frozenset({
    "password", "hashed_password", "access_token", "refresh_token",
    "token", "otp", "otp_code", "secret", "credential", "private_key",
    "document_content", "file_content", "binary_data",
})


def _sanitize_metadata(raw: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not raw:
        return raw
    return {k: v for k, v in raw.items() if k.lower() not in _REDACTED_KEYS}


async def write_audit(
    db: AsyncSession,
    action: str,
    resource: str,
    *,
    resource_id: Optional[str] = None,
    user_id: Optional[str] = None,
    user_email: Optional[str] = None,
    ip_address: Optional[str] = None,
    status_code: int = 200,
    metadata: Optional[Dict[str, Any]] = None,
) -> None:
    """
    Writes one AuditLog record. Never raises — failures are logged to stderr.
    Call after the main DB operation succeeds (before final commit).
    """
    from backend.app.database.models import AuditLog

    try:
        record = AuditLog(
            id=str(uuid.uuid4()),
            user_id=user_id,
            user_email=user_email,
            action=action,
            resource=resource,
            resource_id=resource_id,
            ip_address=ip_address,
            status_code=status_code,
            timestamp=datetime.utcnow(),
        )
        db.add(record)
        await db.flush()
    except Exception as exc:
        logger.error("audit write failed — action=%s resource=%s: %s", action, resource, exc)

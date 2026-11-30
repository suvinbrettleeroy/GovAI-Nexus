"""
GovAI Nexus - In-App Notifications (Phase 3)
Per-citizen notification feed; citizens can only see/mark-read their own.
"""
import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from backend.app.database.session import get_db
from backend.app.database.models import Notification
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_SUPER_ADMIN
)

router = APIRouter(prefix="/notifications", tags=["Notifications"])


class NotificationResponse(BaseModel):
    id: str
    notification_type: str
    title_en: str
    title_ta: Optional[str] = None
    message_en: str
    message_ta: Optional[str] = None
    related_entity_type: Optional[str] = None
    related_entity_id: Optional[str] = None
    is_read: bool
    read_at: Optional[datetime] = None
    created_at: datetime


@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    unread_only: bool = Query(False),
    limit: int = Query(20, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    stmt = (
        select(Notification)
        .where(Notification.user_id == current_user["id"])
        .order_by(Notification.created_at.desc())
        .limit(limit)
    )
    if unread_only:
        stmt = stmt.where(Notification.is_read == False)

    rows = (await db.execute(stmt)).scalars().all()
    return [NotificationResponse(
        id=n.id,
        notification_type=n.notification_type,
        title_en=n.title_en,
        title_ta=n.title_ta,
        message_en=n.message_en,
        message_ta=n.message_ta,
        related_entity_type=n.related_entity_type,
        related_entity_id=n.related_entity_id,
        is_read=n.is_read,
        read_at=n.read_at,
        created_at=n.created_at,
    ) for n in rows]


@router.get("/unread-count")
async def unread_count(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> Dict[str, int]:
    count = (await db.execute(
        select(func.count()).where(
            Notification.user_id == current_user["id"],
            Notification.is_read == False,
        )
    )).scalar_one()
    return {"unread_count": count}


@router.post("/{notification_id}/mark-read")
async def mark_read(
    notification_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    n = await db.get(Notification, notification_id)
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found.")
    if n.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")
    n.is_read = True
    n.read_at = datetime.utcnow()
    return {"status": "marked_read"}


@router.post("/mark-all-read")
async def mark_all_read(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    rows = (await db.execute(
        select(Notification).where(
            Notification.user_id == current_user["id"],
            Notification.is_read == False,
        )
    )).scalars().all()
    now = datetime.utcnow()
    for n in rows:
        n.is_read = True
        n.read_at = now
    return {"marked_count": len(rows)}

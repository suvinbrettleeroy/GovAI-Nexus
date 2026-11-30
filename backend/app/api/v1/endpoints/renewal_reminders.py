"""
GovAI Nexus - Renewal Reminders (Phase 3)
Citizens manage their own document/licence expiry tracking.
"""
import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.database.session import get_db
from backend.app.database.models import RenewalReminder
from backend.app.core.security import get_current_user

router = APIRouter(prefix="/renewal-reminders", tags=["Renewal Reminders"])


class RenewalReminderCreateRequest(BaseModel):
    reminder_type: str = Field(..., description="DOCUMENT or LICENCE")
    title: str
    document_number: Optional[str] = None
    expiry_date: str = Field(..., description="YYYY-MM-DD")
    remind_days_before: int = Field(30, ge=1, le=180)
    notes: Optional[str] = None


class RenewalReminderResponse(BaseModel):
    id: str
    reminder_type: str
    title: str
    document_number: Optional[str] = None
    expiry_date: str
    remind_days_before: int
    is_active: bool
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime


def _to_response(r: RenewalReminder) -> RenewalReminderResponse:
    return RenewalReminderResponse(
        id=r.id,
        reminder_type=r.reminder_type,
        title=r.title,
        document_number=r.document_number,
        expiry_date=r.expiry_date,
        remind_days_before=r.remind_days_before,
        is_active=r.is_active,
        notes=r.notes,
        created_at=r.created_at,
        updated_at=r.updated_at,
    )


@router.get("", response_model=List[RenewalReminderResponse])
async def list_reminders(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    rows = (await db.execute(
        select(RenewalReminder)
        .where(RenewalReminder.user_id == current_user["id"])
        .order_by(RenewalReminder.expiry_date)
    )).scalars().all()
    return [_to_response(r) for r in rows]


@router.post("", response_model=RenewalReminderResponse, status_code=201)
async def create_reminder(
    payload: RenewalReminderCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    now = datetime.utcnow()
    r = RenewalReminder(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        reminder_type=payload.reminder_type,
        title=payload.title,
        document_number=payload.document_number,
        expiry_date=payload.expiry_date,
        remind_days_before=payload.remind_days_before,
        is_active=True,
        notes=payload.notes,
        created_at=now,
        updated_at=now,
    )
    db.add(r)
    return _to_response(r)


@router.patch("/{reminder_id}", response_model=RenewalReminderResponse)
async def update_reminder(
    reminder_id: str,
    payload: RenewalReminderCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    r = await db.get(RenewalReminder, reminder_id)
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    if r.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")
    r.title = payload.title
    r.document_number = payload.document_number
    r.expiry_date = payload.expiry_date
    r.remind_days_before = payload.remind_days_before
    r.notes = payload.notes
    r.updated_at = datetime.utcnow()
    return _to_response(r)


@router.delete("/{reminder_id}", status_code=204)
async def delete_reminder(
    reminder_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    r = await db.get(RenewalReminder, reminder_id)
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found.")
    if r.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")
    await db.delete(r)

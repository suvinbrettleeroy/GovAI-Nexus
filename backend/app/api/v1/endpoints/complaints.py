"""
GovAI Nexus - Grievance & Complaint Redressal Endpoints (Phase 3 DB-backed)
Replaces the in-memory COMPLAINTS_DB with real SQLAlchemy Complaint queries.
"""
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.database.session import get_db
from backend.app.database.models import Complaint, Department, District, Notification
from backend.app.schemas.gov_schemas import (
    ComplaintCreateRequest, ComplaintResponse, ComplaintUpdateRequest
)
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_CITIZEN, ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_SUPER_ADMIN
)

router = APIRouter(prefix="/complaints", tags=["Grievances & CM Helpline"])


def _gen_complaint_number() -> str:
    import random
    return f"TN-GRV-2026-{random.randint(10000, 99999)}"


async def _complaint_to_response(c: Complaint, db: AsyncSession) -> ComplaintResponse:
    dept = await db.get(Department, c.department_id)
    dist = await db.get(District, c.district_id) if c.district_id else None
    return ComplaintResponse(
        id=c.id,
        complaint_number=c.complaint_number,
        department_name=dept.name_en if dept else "",
        district=dist.name_en if dist else "",
        category=c.category,
        subject=c.subject,
        description=c.description,
        priority=c.priority,
        status=c.status,
        created_at=c.created_at,
        resolved_at=c.resolved_at,
    )


@router.get("", response_model=List[ComplaintResponse])
async def list_complaints(
    status_filter: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Citizens see only their own complaints; officers see all."""
    stmt = select(Complaint).order_by(Complaint.created_at.desc())
    if current_user.get("role", ROLE_CITIZEN) == ROLE_CITIZEN:
        stmt = stmt.where(Complaint.user_id == current_user["id"])
    if status_filter:
        stmt = stmt.where(Complaint.status == status_filter.upper())

    rows = (await db.execute(stmt)).scalars().all()
    return [await _complaint_to_response(c, db) for c in rows]


@router.post("", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
async def lodge_complaint(
    payload: ComplaintCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Submits a new grievance with CM Helpline tracking reference."""
    dept = await db.get(Department, payload.department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")

    cid = str(uuid.uuid4())
    complaint = Complaint(
        id=cid,
        complaint_number=_gen_complaint_number(),
        user_id=current_user["id"],
        department_id=payload.department_id,
        district_id=payload.district_id,
        category=payload.category,
        subject=payload.subject,
        description=payload.description,
        priority=payload.priority,
        status="OPEN",
        created_at=datetime.utcnow(),
    )
    db.add(complaint)

    db.add(Notification(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        notification_type="COMPLAINT_STATUS",
        title_en=f"Complaint Registered: {complaint.complaint_number}",
        message_en=f"Your grievance '{payload.subject}' has been registered. Reference: {complaint.complaint_number}",
        related_entity_type="COMPLAINT",
        related_entity_id=cid,
        is_read=False,
        created_at=datetime.utcnow(),
    ))

    dist = await db.get(District, payload.district_id) if payload.district_id else None
    return ComplaintResponse(
        id=cid,
        complaint_number=complaint.complaint_number,
        department_name=dept.name_en,
        district=dist.name_en if dist else "",
        category=payload.category,
        subject=payload.subject,
        description=payload.description,
        priority=payload.priority,
        status="OPEN",
        created_at=complaint.created_at,
        resolved_at=None,
    )


@router.get("/{complaint_id}", response_model=ComplaintResponse)
async def get_complaint(
    complaint_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    c = await db.get(Complaint, complaint_id)
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    if current_user.get("role", ROLE_CITIZEN) == ROLE_CITIZEN and c.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")
    return await _complaint_to_response(c, db)


@router.patch("/{complaint_id}", response_model=ComplaintResponse)
async def update_complaint_status(
    complaint_id: str,
    payload: ComplaintUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles([ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_SUPER_ADMIN])),
):
    """Officers update complaint status and log action taken."""
    c = await db.get(Complaint, complaint_id)
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    c.status = payload.new_status
    if payload.new_status in ("RESOLVED", "CLOSED"):
        c.resolved_at = datetime.utcnow()

    db.add(Notification(
        id=str(uuid.uuid4()),
        user_id=c.user_id,
        notification_type="COMPLAINT_STATUS",
        title_en=f"Complaint {payload.new_status}: {c.complaint_number}",
        message_en=f"Your complaint {c.complaint_number} status: {payload.new_status}. Action: {payload.action_taken}",
        related_entity_type="COMPLAINT",
        related_entity_id=complaint_id,
        is_read=False,
        created_at=datetime.utcnow(),
    ))
    return await _complaint_to_response(c, db)

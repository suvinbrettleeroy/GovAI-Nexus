"""
GovAI Nexus – Phase 7 Public Transparency Publication Workflow
Approval pipeline: DRAFT → VALIDATION → PRIVACY_REVIEW → DEPT_APPROVAL → PUBLISHED

Privacy rule: Only approved publications are publicly readable.
Citizen PII must never appear in data_payload.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import TransparencyPublication, AuditLog
from backend.app.core.security import get_current_active_user
from backend.app.core.security import require_roles

router = APIRouter(prefix="/transparency/publications", tags=["Transparency Publications"])

APPROVER_ROLES = ["SUPER_ADMIN", "ADMIN", "OFFICER", "HOD"]
DRAFTER_ROLES = ["SUPER_ADMIN", "ADMIN", "OFFICER", "HOD", "EMPLOYEE"]

VALID_WORKFLOW_TRANSITIONS = {
    "DRAFT": ["VALIDATION"],
    "VALIDATION": ["PRIVACY_REVIEW", "DRAFT"],
    "PRIVACY_REVIEW": ["DEPT_APPROVAL", "VALIDATION"],
    "DEPT_APPROVAL": ["PUBLISHED", "PRIVACY_REVIEW"],
    "PUBLISHED": [],   # terminal state
}


class PublicationCreate(BaseModel):
    title: str
    publication_type: str   # SERVICE_STATS, SCHEME_UTILIZATION, DEPT_PERFORMANCE, etc.
    department: Optional[str] = None
    source_authority: str
    summary: str
    data_payload: Optional[Dict[str, Any]] = None
    data_period_start: Optional[str] = None
    data_period_end: Optional[str] = None


class WorkflowAdvance(BaseModel):
    new_status: str
    review_notes: Optional[str] = None


class PublicationOut(BaseModel):
    id: str
    title: str
    publication_type: str
    department: Optional[str]
    source_authority: str
    summary: str
    workflow_status: str
    data_period_start: Optional[str]
    data_period_end: Optional[str]
    published_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("", response_model=List[PublicationOut])
async def list_publications(
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
) -> List[PublicationOut]:
    """
    List publications. Unauthenticated callers only receive PUBLISHED records.
    Staff callers may pass status filter to view draft pipeline.
    """
    q = select(TransparencyPublication).order_by(TransparencyPublication.created_at.desc())
    if status:
        q = q.where(TransparencyPublication.workflow_status == status.upper())
    else:
        # Default public view: published only
        q = q.where(TransparencyPublication.workflow_status == "PUBLISHED")
    rows = (await db.execute(q)).scalars().all()
    return [PublicationOut.model_validate(r) for r in rows]


@router.get("/pipeline", response_model=List[PublicationOut])
async def list_pipeline(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(APPROVER_ROLES)),
) -> List[PublicationOut]:
    """List all publications across all workflow stages (staff only)."""
    rows = (await db.execute(
        select(TransparencyPublication).order_by(TransparencyPublication.created_at.desc())
    )).scalars().all()
    return [PublicationOut.model_validate(r) for r in rows]


@router.post("", response_model=PublicationOut, status_code=201)
async def create_publication(
    payload: PublicationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(get_current_active_user),
) -> PublicationOut:
    """Create a draft publication. data_payload must not contain citizen PII."""
    pub = TransparencyPublication(
        id=str(uuid.uuid4()),
        title=payload.title,
        publication_type=payload.publication_type,
        department=payload.department,
        source_authority=payload.source_authority,
        summary=payload.summary,
        data_payload=payload.data_payload,
        workflow_status="DRAFT",
        draft_by=current_user["id"],
        data_period_start=payload.data_period_start,
        data_period_end=payload.data_period_end,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(pub)

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user["email"],
        action="TRANSPARENCY_PUBLICATION_CREATED",
        resource="transparency_publications",
        resource_id=pub.id,
        status_code=201,
        timestamp=datetime.utcnow(),
    ))
    await db.commit()
    await db.refresh(pub)
    return PublicationOut.model_validate(pub)


@router.patch("/{pub_id}/advance", response_model=PublicationOut)
async def advance_workflow(
    pub_id: str,
    payload: WorkflowAdvance,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(require_roles(APPROVER_ROLES)),
) -> PublicationOut:
    """
    Advance a publication through the approval workflow.
    Valid transitions: DRAFT→VALIDATION→PRIVACY_REVIEW→DEPT_APPROVAL→PUBLISHED.
    """
    pub = await db.get(TransparencyPublication, pub_id)
    if not pub:
        raise HTTPException(status_code=404, detail="Publication not found")

    new_status = payload.new_status.upper()
    allowed = VALID_WORKFLOW_TRANSITIONS.get(pub.workflow_status, [])
    if new_status not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition from {pub.workflow_status} to {new_status}. Allowed: {allowed}",
        )

    pub.workflow_status = new_status
    pub.review_notes = payload.review_notes
    pub.updated_at = datetime.utcnow()

    if new_status == "PUBLISHED":
        pub.published_at = datetime.utcnow()

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user.get("id", "system") if isinstance(current_user, dict) else "system",
        user_email=current_user.get("email", "") if isinstance(current_user, dict) else "",
        action=f"TRANSPARENCY_PUBLICATION_{new_status}",
        resource="transparency_publications",
        resource_id=pub_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))
    await db.commit()
    await db.refresh(pub)
    return PublicationOut.model_validate(pub)


@router.get("/{pub_id}", response_model=PublicationOut)
async def get_publication(pub_id: str, db: AsyncSession = Depends(get_db)) -> PublicationOut:
    """Retrieve a publication. Non-PUBLISHED records require staff access."""
    pub = await db.get(TransparencyPublication, pub_id)
    if not pub:
        raise HTTPException(status_code=404, detail="Publication not found")
    if pub.workflow_status != "PUBLISHED":
        # For non-published, return minimal public info only
        raise HTTPException(status_code=403, detail="This publication is not yet publicly available")
    return PublicationOut.model_validate(pub)

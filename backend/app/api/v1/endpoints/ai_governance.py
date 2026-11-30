"""
GovAI Nexus – Phase 7 AI Governance Registry
One entry per deployed AI system. Records purpose, ownership, evaluation results,
limitations, privacy/fairness considerations, and human oversight requirements.
No system is marked approved without evidence-backed evaluation_results.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import AIGovernanceEntry, AuditLog
from backend.app.core.security import get_current_active_user
from backend.app.core.security import require_roles

router = APIRouter(prefix="/governance/ai-registry", tags=["AI Governance Registry"])

GOVERNANCE_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"]
GOVERNANCE_VIEWER_ROLES = ["SUPER_ADMIN", "ADMIN", "OFFICER", "HOD", "EMPLOYEE"]


class GovernanceEntryCreate(BaseModel):
    system_name: str
    purpose: str
    business_owner: str
    technical_owner: str
    ai_provider: str
    model_name: str
    model_version: str
    dataset_sources: Optional[List[str]] = None
    evaluation_results: Optional[Dict[str, Any]] = None
    known_limitations: Optional[str] = None
    privacy_considerations: Optional[str] = None
    fairness_considerations: Optional[str] = None
    explainability_info: Optional[str] = None
    human_oversight_required: bool = True
    risk_classification: str = "MEDIUM"
    deployment_status: str = "PRODUCTION"
    last_review_date: Optional[str] = None
    next_review_date: Optional[str] = None


class GovernanceEntryUpdate(BaseModel):
    evaluation_results: Optional[Dict[str, Any]] = None
    known_limitations: Optional[str] = None
    privacy_considerations: Optional[str] = None
    fairness_considerations: Optional[str] = None
    # approval_status can only be set to APPROVED when evaluation_results exist
    approval_status: Optional[str] = None
    deployment_status: Optional[str] = None
    monitoring_status: Optional[str] = None
    last_review_date: Optional[str] = None
    next_review_date: Optional[str] = None
    risk_classification: Optional[str] = None


class GovernanceEntryOut(BaseModel):
    id: str
    system_name: str
    purpose: str
    business_owner: str
    technical_owner: str
    ai_provider: str
    model_name: str
    model_version: str
    dataset_sources: Optional[List[str]]
    evaluation_results: Optional[Dict[str, Any]]
    known_limitations: Optional[str]
    privacy_considerations: Optional[str]
    fairness_considerations: Optional[str]
    explainability_info: Optional[str]
    human_oversight_required: bool
    risk_classification: str
    approval_status: str
    deployment_status: str
    monitoring_status: str
    last_review_date: Optional[str]
    next_review_date: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


@router.get("", response_model=List[GovernanceEntryOut])
async def list_governance_entries(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(GOVERNANCE_VIEWER_ROLES)),
) -> List[GovernanceEntryOut]:
    """List all AI systems in the governance registry."""
    rows = (await db.execute(
        select(AIGovernanceEntry).order_by(AIGovernanceEntry.system_name)
    )).scalars().all()
    return [GovernanceEntryOut.model_validate(r) for r in rows]


@router.post("", response_model=GovernanceEntryOut, status_code=201)
async def create_governance_entry(
    payload: GovernanceEntryCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(get_current_active_user),
) -> GovernanceEntryOut:
    """Register a new AI system in the governance registry."""
    # Reject duplicate system names
    existing = (await db.execute(
        select(AIGovernanceEntry).where(AIGovernanceEntry.system_name == payload.system_name)
    )).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail=f"AI system '{payload.system_name}' already registered")

    entry = AIGovernanceEntry(
        id=str(uuid.uuid4()),
        system_name=payload.system_name,
        purpose=payload.purpose,
        business_owner=payload.business_owner,
        technical_owner=payload.technical_owner,
        ai_provider=payload.ai_provider,
        model_name=payload.model_name,
        model_version=payload.model_version,
        dataset_sources=payload.dataset_sources,
        evaluation_results=payload.evaluation_results,
        known_limitations=payload.known_limitations,
        privacy_considerations=payload.privacy_considerations,
        fairness_considerations=payload.fairness_considerations,
        explainability_info=payload.explainability_info,
        human_oversight_required=payload.human_oversight_required,
        risk_classification=payload.risk_classification.upper(),
        approval_status="PENDING_REVIEW",   # never auto-approved
        deployment_status=payload.deployment_status.upper(),
        monitoring_status="ACTIVE",
        last_review_date=payload.last_review_date,
        next_review_date=payload.next_review_date,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(entry)

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user["email"],
        action="AI_GOVERNANCE_ENTRY_CREATED",
        resource="ai_governance_entries",
        resource_id=entry.id,
        status_code=201,
        timestamp=datetime.utcnow(),
    ))
    await db.commit()
    await db.refresh(entry)
    return GovernanceEntryOut.model_validate(entry)


@router.patch("/{entry_id}", response_model=GovernanceEntryOut)
async def update_governance_entry(
    entry_id: str,
    payload: GovernanceEntryUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(require_roles(GOVERNANCE_ADMIN_ROLES)),
) -> GovernanceEntryOut:
    """Update a governance entry. APPROVED status requires non-empty evaluation_results."""
    entry = await db.get(AIGovernanceEntry, entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Governance entry not found")

    if payload.approval_status == "APPROVED":
        effective_results = payload.evaluation_results or entry.evaluation_results
        if not effective_results:
            raise HTTPException(
                status_code=400,
                detail="Cannot mark APPROVED without evaluation_results. Submit evaluation evidence first.",
            )

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(entry, field, value)
    entry.updated_at = datetime.utcnow()

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=entry_id,
        user_email="",
        action="AI_GOVERNANCE_ENTRY_UPDATED",
        resource="ai_governance_entries",
        resource_id=entry_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))
    await db.commit()
    await db.refresh(entry)
    return GovernanceEntryOut.model_validate(entry)


@router.get("/{entry_id}", response_model=GovernanceEntryOut)
async def get_governance_entry(
    entry_id: str,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(GOVERNANCE_VIEWER_ROLES)),
) -> GovernanceEntryOut:
    """Retrieve a single governance entry."""
    entry = await db.get(AIGovernanceEntry, entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Governance entry not found")
    return GovernanceEntryOut.model_validate(entry)

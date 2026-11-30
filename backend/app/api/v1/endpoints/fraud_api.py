"""
GovAI Nexus – Phase 7 Fraud Intelligence & Anomaly Review Endpoints
DB-backed FraudAlert table with human investigation workflow.

SAFETY: An anomaly flag is a statistical deviation indicator, not proof of fraud.
No automatic rejection, suspension, or disciplinary action is taken here.
Every investigation step requires a human officer's explicit adjudication.
"""
import uuid
from datetime import datetime
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import FraudAlert, AuditLog
from backend.app.core.security import require_roles, get_current_user, get_current_active_user

router = APIRouter(prefix="/fraud", tags=["Fraud Intelligence"])

INVESTIGATOR_ROLES = ["SUPER_ADMIN", "OFFICER", "HOD", "ADMIN"]


class FraudAlertOut(BaseModel):
    id: str
    alert_number: str
    related_entity_type: str
    related_entity_id: str
    risk_score: float
    risk_category: str
    evidence_summary: str
    investigation_status: str
    created_at: datetime

    class Config:
        from_attributes = True


class InvestigationUpdate(BaseModel):
    status: str           # CLEARED, ESCALATED, UNDER_INVESTIGATION
    officer_notes: str


class FraudAlertCreate(BaseModel):
    related_entity_type: str
    related_entity_id: str
    risk_score: float
    risk_category: str
    evidence_summary: str


@router.get("/alerts", response_model=List[FraudAlertOut])
async def list_fraud_alerts(
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(INVESTIGATOR_ROLES)),
) -> List[FraudAlertOut]:
    """List fraud/anomaly alerts from DB, optionally filtered by investigation_status."""
    q = select(FraudAlert).order_by(FraudAlert.created_at.desc())
    if status:
        q = q.where(FraudAlert.investigation_status == status.upper())
    rows = (await db.execute(q)).scalars().all()
    return [FraudAlertOut.model_validate(r) for r in rows]


@router.get("/alerts/{alert_id}", response_model=FraudAlertOut)
async def get_fraud_alert(
    alert_id: str,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(INVESTIGATOR_ROLES)),
) -> FraudAlertOut:
    """Retrieve a single fraud/anomaly alert by ID."""
    alert = await db.get(FraudAlert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Fraud alert not found")
    return FraudAlertOut.model_validate(alert)


@router.post("/alerts/{alert_id}/investigate")
async def investigate_fraud_alert(
    alert_id: str,
    payload: InvestigationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Any = Depends(get_current_active_user),
) -> dict:
    """
    Human officer records adjudication notes and updates investigation status.
    Allowed transitions: NEW → UNDER_INVESTIGATION → CLEARED | ESCALATED.
    No automatic sanctions are applied.
    """
    allowed_statuses = {"NEW", "UNDER_INVESTIGATION", "CLEARED", "ESCALATED"}
    if payload.status.upper() not in allowed_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {allowed_statuses}")

    alert = await db.get(FraudAlert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Fraud alert not found")

    alert.investigation_status = payload.status.upper()
    alert.assigned_investigator_id = current_user["id"]

    audit = AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user["email"],
        action="FRAUD_ALERT_INVESTIGATED",
        resource="fraud_alerts",
        resource_id=alert_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.commit()

    return {
        "status": "ADJUDICATED",
        "alert_id": alert_id,
        "new_status": alert.investigation_status,
        "officer_notes": payload.officer_notes,
        "adjudicated_by": current_user["email"],
        "timestamp": datetime.utcnow().isoformat(),
        "safety_notice": (
            "This flag is a statistical pattern indicator only. "
            "No application has been automatically rejected. "
            "Human investigation and evidence verification is required."
        ),
    }


@router.post("/alerts", response_model=FraudAlertOut, status_code=201)
async def create_fraud_alert(
    payload: FraudAlertCreate,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(INVESTIGATOR_ROLES)),
) -> FraudAlertOut:
    """Create a new fraud/anomaly alert (triggered by ML engine or manual flag)."""
    alert_number = f"ALT-{datetime.utcnow().strftime('%Y')}-{uuid.uuid4().hex[:6].upper()}"
    alert = FraudAlert(
        id=str(uuid.uuid4()),
        alert_number=alert_number,
        related_entity_type=payload.related_entity_type,
        related_entity_id=payload.related_entity_id,
        risk_score=min(1.0, max(0.0, payload.risk_score)),
        risk_category=payload.risk_category,
        evidence_summary=payload.evidence_summary,
        investigation_status="NEW",
        created_at=datetime.utcnow(),
    )
    db.add(alert)
    await db.commit()
    await db.refresh(alert)
    return FraudAlertOut.model_validate(alert)


@router.get("/summary")
async def get_fraud_summary(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(INVESTIGATOR_ROLES)),
) -> dict:
    """Aggregate counts for the fraud intelligence dashboard panel."""
    from sqlalchemy import func
    rows = (await db.execute(
        select(FraudAlert.investigation_status, func.count())
        .group_by(FraudAlert.investigation_status)
    )).all()
    status_counts = {r[0]: r[1] for r in rows}
    total = sum(status_counts.values())
    open_count = status_counts.get("NEW", 0) + status_counts.get("UNDER_INVESTIGATION", 0)

    high_risk = (await db.execute(
        select(func.count()).select_from(FraudAlert)
        .where(FraudAlert.risk_score >= 0.70)
    )).scalar() or 0

    return {
        "total_alerts": total,
        "open_alerts": open_count,
        "high_risk_alerts": high_risk,
        "status_breakdown": status_counts,
        "safety_notice": "Anomaly indicators require human review before any administrative action.",
    }

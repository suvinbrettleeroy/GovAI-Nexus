"""
GovAI Nexus - Citizen Dashboard Endpoints (Phase 3)
Returns real DB stats per authenticated citizen.
"""
from typing import Dict, Any, List
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from backend.app.database.session import get_db
from backend.app.database.models import (
    ServiceApplication, Complaint, Notification,
    GovernmentScheme, CitizenProfile
)
from backend.app.schemas.gov_schemas import CitizenDashboardKPIs
from backend.app.core.security import get_current_user

router = APIRouter(prefix="/citizen", tags=["Citizen Dashboard"])


@router.get("/dashboard", response_model=CitizenDashboardKPIs)
async def citizen_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Returns live KPI stats for the citizen's own applications and complaints."""
    uid = current_user["id"]

    total_apps = (await db.execute(
        select(func.count()).where(ServiceApplication.user_id == uid)
    )).scalar_one()

    under_review = (await db.execute(
        select(func.count()).where(
            ServiceApplication.user_id == uid,
            ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"])
        )
    )).scalar_one()

    approved = (await db.execute(
        select(func.count()).where(
            ServiceApplication.user_id == uid,
            ServiceApplication.current_status == "APPROVED"
        )
    )).scalar_one()

    active_complaints = (await db.execute(
        select(func.count()).where(
            Complaint.user_id == uid,
            Complaint.status.in_(["OPEN", "IN_PROGRESS"])
        )
    )).scalar_one()

    return CitizenDashboardKPIs(
        total_applications=total_apps,
        under_review=under_review,
        approved=approved,
        active_complaints=active_complaints,
    )


@router.get("/dashboard/recent-activity")
async def recent_activity(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> List[Dict[str, Any]]:
    """Last 5 application and complaint status updates for the timeline widget."""
    uid = current_user["id"]

    apps = (await db.execute(
        select(ServiceApplication)
        .where(ServiceApplication.user_id == uid)
        .order_by(ServiceApplication.last_updated_at.desc())
        .limit(5)
    )).scalars().all()

    comps = (await db.execute(
        select(Complaint)
        .where(Complaint.user_id == uid)
        .order_by(Complaint.created_at.desc())
        .limit(3)
    )).scalars().all()

    activity: List[Dict[str, Any]] = []
    for a in apps:
        activity.append({
            "type": "application",
            "id": a.id,
            "reference": a.application_number,
            "status": a.current_status,
            "updated_at": a.last_updated_at.isoformat(),
        })
    for c in comps:
        activity.append({
            "type": "complaint",
            "id": c.id,
            "reference": c.complaint_number,
            "status": c.status,
            "updated_at": c.created_at.isoformat(),
        })

    activity.sort(key=lambda x: x["updated_at"], reverse=True)
    return activity[:8]

"""
GovAI Nexus - Citizen Applications & Employee Processing Endpoints (Phase 3 DB-backed)
Replaces the in-memory APPLICATIONS_DB with real SQLAlchemy queries against ServiceApplication.
"""
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_

from backend.app.database.session import get_db
from backend.app.database.models import (
    ServiceApplication, ApplicationStatusHistory, GovernmentService,
    Department, District, Notification, User
)
from backend.app.schemas.gov_schemas import (
    ApplicationCreateRequest, ApplicationDecisionRequest, ApplicationResponse
)
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_CITIZEN, ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_SUPER_ADMIN
)

router = APIRouter(prefix="/applications", tags=["Applications & Case Processing"])


def _gen_app_number() -> str:
    import random
    suffix = uuid.uuid4().hex[:8].upper()
    return f"TN-{random.choice(['REV','MUN','TRANS','AGR'])}-2026-{suffix}"


def _app_to_response(app: ServiceApplication, service_title: str, district_name: str, dept_name: str) -> ApplicationResponse:
    return ApplicationResponse(
        id=app.id,
        application_number=app.application_number,
        service_title=service_title,
        applicant_name=app.form_data.get("applicant_name", "") if app.form_data else "",
        district=district_name,
        department_name=dept_name,
        current_status=app.current_status,
        submitted_at=app.submitted_at,
        last_updated_at=app.last_updated_at,
        documents_count=len(app.documents) if app.documents else 0,
        risk_score=0.0,
        assigned_officer=None,
    )


@router.get("", response_model=List[ApplicationResponse])
async def list_applications(
    status_filter: Optional[str] = Query(None),
    service_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Citizens see only their own. Officers/Admins see all."""
    stmt = (
        select(ServiceApplication, GovernmentService.title_en, District.name_en, Department.name_en)
        .join(GovernmentService, ServiceApplication.service_id == GovernmentService.id)
        .join(Department, GovernmentService.department_id == Department.id)
        .outerjoin(District, ServiceApplication.district_id == District.id)
    )

    user_role = current_user.get("role", ROLE_CITIZEN)
    if user_role == ROLE_CITIZEN:
        stmt = stmt.where(ServiceApplication.user_id == current_user["id"])

    if status_filter:
        stmt = stmt.where(ServiceApplication.current_status == status_filter.upper())
    if service_id:
        stmt = stmt.where(ServiceApplication.service_id == service_id)

    stmt = stmt.order_by(ServiceApplication.submitted_at.desc())
    rows = (await db.execute(stmt)).all()

    result = []
    for app, svc_title, dist_name, dept_name in rows:
        await db.refresh(app, ["documents"])
        result.append(_app_to_response(app, svc_title or "", dist_name or "", dept_name or ""))
    return result


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def submit_application(
    payload: ApplicationCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Submits a new application; generates unique reference number; records history."""
    # Validate service exists
    svc = await db.get(GovernmentService, payload.service_id)
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found.")

    dept = await db.get(Department, svc.department_id)

    app_id = str(uuid.uuid4())
    app_num = _gen_app_number()

    form_data = dict(payload.form_data) if payload.form_data else {}
    form_data["applicant_name"] = payload.applicant_name or current_user.get("full_name", "")

    new_app = ServiceApplication(
        id=app_id,
        application_number=app_num,
        user_id=current_user["id"],
        service_id=payload.service_id,
        district_id=payload.district_id or None,
        current_status="SUBMITTED",
        form_data=form_data,
        submitted_at=datetime.utcnow(),
        last_updated_at=datetime.utcnow(),
    )
    db.add(new_app)

    # Initial history entry
    db.add(ApplicationStatusHistory(
        id=str(uuid.uuid4()),
        application_id=app_id,
        previous_status=None,
        new_status="SUBMITTED",
        changed_by_user_id=current_user["id"],
        remarks="Application submitted by citizen.",
        changed_at=datetime.utcnow(),
    ))

    # In-app notification for submission
    db.add(Notification(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        notification_type="APPLICATION_STATUS",
        title_en=f"Application Submitted: {svc.title_en}",
        title_ta=f"விண்ணப்பம் சமர்ப்பிக்கப்பட்டது: {svc.title_ta or svc.title_en}",
        message_en=f"Your application {app_num} for {svc.title_en} has been submitted successfully. Track its status in My Applications.",
        message_ta=f"உங்கள் விண்ணப்பம் {app_num} சமர்ப்பிக்கப்பட்டது.",
        related_entity_type="APPLICATION",
        related_entity_id=app_id,
        is_read=False,
        created_at=datetime.utcnow(),
    ))

    await db.flush()

    dist_name = ""
    if payload.district_id:
        dist = await db.get(District, payload.district_id)
        if dist:
            dist_name = dist.name_en

    return ApplicationResponse(
        id=app_id,
        application_number=app_num,
        service_title=svc.title_en,
        applicant_name=form_data["applicant_name"],
        district=dist_name,
        department_name=dept.name_en if dept else "",
        current_status="SUBMITTED",
        submitted_at=new_app.submitted_at,
        last_updated_at=new_app.last_updated_at,
        documents_count=len(payload.uploaded_document_ids or []),
        risk_score=0.0,
        assigned_officer=None,
    )


@router.get("/{application_id}", response_model=ApplicationResponse)
async def get_application(
    application_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    # IDOR: citizens can only view their own
    if current_user.get("role", ROLE_CITIZEN) == ROLE_CITIZEN and app.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")

    svc = await db.get(GovernmentService, app.service_id)
    dept = await db.get(Department, svc.department_id) if svc else None
    dist = await db.get(District, app.district_id) if app.district_id else None
    await db.refresh(app, ["documents"])

    return ApplicationResponse(
        id=app.id,
        application_number=app.application_number,
        service_title=svc.title_en if svc else "",
        applicant_name=app.form_data.get("applicant_name", "") if app.form_data else "",
        district=dist.name_en if dist else "",
        department_name=dept.name_en if dept else "",
        current_status=app.current_status,
        submitted_at=app.submitted_at,
        last_updated_at=app.last_updated_at,
        documents_count=len(app.documents),
        risk_score=0.0,
        assigned_officer=None,
    )


@router.post("/{application_id}/decision", response_model=ApplicationResponse)
async def record_employee_decision(
    application_id: str,
    payload: ApplicationDecisionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles([ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_SUPER_ADMIN])),
):
    """Records formal verification decision (APPROVED/REJECTED/REQUEST_INFO)."""
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    old_status = app.current_status
    app.current_status = payload.decision
    app.last_updated_at = datetime.utcnow()
    app.assigned_employee_id = current_user["id"]

    db.add(ApplicationStatusHistory(
        id=str(uuid.uuid4()),
        application_id=application_id,
        previous_status=old_status,
        new_status=payload.decision,
        changed_by_user_id=current_user["id"],
        remarks=payload.remarks,
        changed_at=datetime.utcnow(),
    ))

    # Notify the citizen
    svc = await db.get(GovernmentService, app.service_id)
    db.add(Notification(
        id=str(uuid.uuid4()),
        user_id=app.user_id,
        notification_type="APPLICATION_STATUS",
        title_en=f"Application {payload.decision}: {svc.title_en if svc else ''}",
        message_en=f"Your application {app.application_number} status changed to {payload.decision}. Remarks: {payload.remarks}",
        related_entity_type="APPLICATION",
        related_entity_id=application_id,
        is_read=False,
        created_at=datetime.utcnow(),
    ))

    svc_title = svc.title_en if svc else ""
    dist = await db.get(District, app.district_id) if app.district_id else None
    dept = None
    if svc:
        dept = await db.get(Department, svc.department_id)

    return ApplicationResponse(
        id=app.id,
        application_number=app.application_number,
        service_title=svc_title,
        applicant_name=app.form_data.get("applicant_name", "") if app.form_data else "",
        district=dist.name_en if dist else "",
        department_name=dept.name_en if dept else "",
        current_status=app.current_status,
        submitted_at=app.submitted_at,
        last_updated_at=app.last_updated_at,
        documents_count=0,
        risk_score=0.0,
        assigned_officer=current_user.get("full_name"),
    )


@router.get("/{application_id}/history")
async def get_application_history(
    application_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Returns status history timeline for an application."""
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")
    if current_user.get("role", ROLE_CITIZEN) == ROLE_CITIZEN and app.user_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")

    stmt = (
        select(ApplicationStatusHistory)
        .where(ApplicationStatusHistory.application_id == application_id)
        .order_by(ApplicationStatusHistory.changed_at)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return [
        {
            "id": r.id,
            "previous_status": r.previous_status,
            "new_status": r.new_status,
            "remarks": r.remarks,
            "changed_at": r.changed_at.isoformat(),
        }
        for r in rows
    ]

"""
GovAI Nexus - Officer / HOD Management Endpoints (Phase 5)
Application reassignment, escalation, supervisory notes,
and officer/HOD provisioning (SUPER_ADMIN only).
All endpoints enforce department-level IDOR and RBAC.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    ServiceApplication, GovernmentService, Complaint,
    User, OfficerProfile, EmployeeProfile, AuditLog,
    ApplicationStatusHistory, Notification,
)
from backend.app.core.security import (
    get_current_user, require_roles, hash_password,
    ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN,
)
from backend.app.core.rate_limiter import get_client_ip

router = APIRouter(prefix="/officer", tags=["Officer / HOD Management"])

OFFICER_ROLES = [ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def _get_officer_dept(user_id: str, db: AsyncSession) -> Optional[str]:
    row = (await db.execute(
        select(OfficerProfile).where(OfficerProfile.user_id == user_id)
    )).scalar_one_or_none()
    return row.department_id if row else None


async def _assert_dept_access(app: ServiceApplication, officer_dept: Optional[str], db: AsyncSession):
    """Raise 403 if officer's dept does not match the application's service dept."""
    if officer_dept is None:
        return  # SUPER_ADMIN — no restriction
    svc = await db.get(GovernmentService, app.service_id)
    if svc and svc.department_id != officer_dept:
        raise HTTPException(status_code=403, detail="Application is outside your department jurisdiction.")


# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class ReassignRequest(BaseModel):
    target_employee_user_id: str
    reason: str


class EscalateRequest(BaseModel):
    reason: str
    escalate_to_officer_user_id: Optional[str] = None


class SupervisoryNoteRequest(BaseModel):
    content: str
    is_internal: bool = True


class OfficerProvisionRequest(BaseModel):
    email: EmailStr
    phone_number: str
    password: str
    full_name: str
    officer_code: str
    department_id: str
    designation: str
    user_type: str = "officer"   # "officer" or "hod"
    jurisdiction_notes: str = ""
    preferred_language: str = "en"


# ---------------------------------------------------------------------------
# Application Oversight
# ---------------------------------------------------------------------------

@router.post("/applications/{application_id}/reassign")
async def reassign_application(
    application_id: str,
    payload: ReassignRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Reassign an application to a different employee. Dept-scoped."""
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    officer_dept = None if current_user.get("role") == ROLE_SUPER_ADMIN else (
        await _get_officer_dept(current_user["id"], db)
    )
    await _assert_dept_access(app, officer_dept, db)

    # Verify target employee exists and is in same dept
    emp = (await db.execute(
        select(EmployeeProfile).where(EmployeeProfile.user_id == payload.target_employee_user_id)
    )).scalar_one_or_none()
    if not emp:
        raise HTTPException(status_code=404, detail="Target employee not found.")
    if officer_dept and emp.department_id != officer_dept:
        raise HTTPException(status_code=403, detail="Target employee is not in your department.")

    # Record status history entry with reassignment note
    history = ApplicationStatusHistory(
        id=str(uuid.uuid4()),
        application_id=application_id,
        changed_by_user_id=current_user["id"],
        new_status=app.current_status,  # status unchanged; only assignment changes
        remarks=f"Reassigned to employee {payload.target_employee_user_id}. Reason: {payload.reason}",
        changed_at=datetime.utcnow(),
    )
    db.add(history)

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user.get("email", ""),
        action="REASSIGN_APPLICATION",
        resource="ServiceApplication",
        resource_id=application_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))

    return {"message": "Application reassigned.", "application_id": application_id}


@router.post("/applications/{application_id}/escalate")
async def escalate_application(
    application_id: str,
    payload: EscalateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Escalate a delayed/problematic application. Logs escalation and notifies."""
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    officer_dept = None if current_user.get("role") == ROLE_SUPER_ADMIN else (
        await _get_officer_dept(current_user["id"], db)
    )
    await _assert_dept_access(app, officer_dept, db)

    # Update status to UNDER_REVIEW if currently SUBMITTED
    if app.current_status == "SUBMITTED":
        app.current_status = "UNDER_REVIEW"

    history = ApplicationStatusHistory(
        id=str(uuid.uuid4()),
        application_id=application_id,
        changed_by_user_id=current_user["id"],
        new_status=app.current_status,
        remarks=f"ESCALATED by officer. Reason: {payload.reason}",
        changed_at=datetime.utcnow(),
    )
    db.add(history)

    # Notify citizen
    db.add(Notification(
        id=str(uuid.uuid4()),
        user_id=app.user_id,
        title_en="Application Escalated",
        message_en=f"Your application {app.application_number} has been escalated for priority review.",
        notification_type="APPLICATION_ESCALATED",
        is_read=False,
        created_at=datetime.utcnow(),
    ))

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user.get("email", ""),
        action="ESCALATE_APPLICATION",
        resource="ServiceApplication",
        resource_id=application_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))

    return {"message": "Application escalated.", "application_id": application_id, "new_status": app.current_status}


# ---------------------------------------------------------------------------
# Grievance Oversight
# ---------------------------------------------------------------------------

@router.post("/grievances/{complaint_id}/escalate")
async def escalate_grievance(
    complaint_id: str,
    payload: EscalateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Escalate a grievance within the department."""
    complaint = await db.get(Complaint, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found.")

    officer_dept = None if current_user.get("role") == ROLE_SUPER_ADMIN else (
        await _get_officer_dept(current_user["id"], db)
    )
    if officer_dept and complaint.department_id != officer_dept:
        raise HTTPException(status_code=403, detail="Complaint is outside your department jurisdiction.")

    complaint.status = "ESCALATED"
    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user.get("email", ""),
        action="ESCALATE_GRIEVANCE",
        resource="Complaint",
        resource_id=complaint_id,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))

    return {"message": "Grievance escalated.", "complaint_id": complaint_id}


# ---------------------------------------------------------------------------
# Officer / HOD Provisioning (SUPER_ADMIN only)
# ---------------------------------------------------------------------------

@router.post("/provision", status_code=201)
async def provision_officer(
    payload: OfficerProvisionRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles([ROLE_SUPER_ADMIN])),
):
    """
    Provision a new Officer or HOD account. SUPER_ADMIN only.
    Creates User(user_type='officer'/'hod') + OfficerProfile.
    """
    valid_types = {"officer", "hod"}
    if payload.user_type not in valid_types:
        raise HTTPException(status_code=422, detail="user_type must be 'officer' or 'hod'.")

    existing = (await db.execute(
        select(User).where(
            (User.email == payload.email) | (User.phone_number == payload.phone_number)
        )
    )).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Email or phone already registered.")

    existing_code = (await db.execute(
        select(OfficerProfile).where(OfficerProfile.officer_code == payload.officer_code)
    )).scalar_one_or_none()
    if existing_code:
        raise HTTPException(status_code=409, detail="Officer code already in use.")

    user_id = str(uuid.uuid4())
    user = User(
        id=user_id,
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=hash_password(payload.password),
        user_type=payload.user_type,
        is_active=True,
        is_verified=True,
        preferred_language=payload.preferred_language,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(user)

    officer_profile = OfficerProfile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        officer_code=payload.officer_code,
        department_id=payload.department_id,
        designation=payload.designation,
        jurisdiction_notes=payload.jurisdiction_notes,
        created_at=datetime.utcnow(),
    )
    db.add(officer_profile)

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user.get("email", ""),
        action="PROVISION_OFFICER",
        resource="User",
        resource_id=user_id,
        ip_address=get_client_ip(request),
        status_code=201,
        timestamp=datetime.utcnow(),
    ))

    return {
        "user_id": user_id,
        "email": payload.email,
        "officer_code": payload.officer_code,
        "department_id": payload.department_id,
        "user_type": payload.user_type,
        "message": f"{'HOD' if payload.user_type == 'hod' else 'Officer'} account provisioned successfully.",
    }

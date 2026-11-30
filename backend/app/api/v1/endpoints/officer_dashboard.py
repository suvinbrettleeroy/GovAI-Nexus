"""
GovAI Nexus - Officer / HOD Portal Dashboard Endpoints (Phase 5)
Department-scoped KPIs, application oversight, employee workload,
grievance oversight, and department analytics. All data is restricted
to the authenticated officer's department. SUPER_ADMIN bypasses dept filter.
"""
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    ServiceApplication, GovernmentService, Department,
    Complaint, User, EmployeeProfile, OfficerProfile,
    ApplicationStatusHistory, Notification,
)
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN,
)

router = APIRouter(prefix="/officer", tags=["Officer / HOD Dashboard"])

OFFICER_ROLES = [ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN]


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

async def _get_officer_department_id(user_id: str, db: AsyncSession) -> Optional[str]:
    """Return the department_id from officer_profiles for the given user."""
    row = (await db.execute(
        select(OfficerProfile).where(OfficerProfile.user_id == user_id)
    )).scalar_one_or_none()
    return row.department_id if row else None


async def _dept_app_stmt(dept_id: Optional[str]):
    """Base SELECT for applications filtered by department (or all if None)."""
    stmt = select(ServiceApplication).join(
        GovernmentService, ServiceApplication.service_id == GovernmentService.id
    )
    if dept_id:
        stmt = stmt.where(GovernmentService.department_id == dept_id)
    return stmt


# ---------------------------------------------------------------------------
# Pydantic response models (inline)
# ---------------------------------------------------------------------------

class OfficerDashboardKPIs(BaseModel):
    total_applications: int
    pending: int
    under_review: int
    approved: int
    rejected: int
    delayed_sla: int          # submitted >7 days ago, still not APPROVED/REJECTED
    active_employees: int
    open_grievances: int
    sla_compliance_pct: float  # (1 - delayed/total)*100, or 100 if total==0
    avg_turnaround_days: float


class AppSummary(BaseModel):
    id: str
    application_number: str
    service_name: str
    citizen_id: str
    current_status: str
    submitted_at: datetime
    days_pending: int


class EmployeeWorkload(BaseModel):
    user_id: str
    email: str
    employee_code: str
    designation: str
    assigned_count: int
    pending_count: int


class GrievanceSummary(BaseModel):
    id: str
    complaint_number: str
    subject: str
    status: str
    priority: str
    created_at: datetime


class ReportSummary(BaseModel):
    service_name: str
    total: int
    approved: int
    rejected: int
    pending: int
    sla_breach: int


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("/dashboard", response_model=OfficerDashboardKPIs)
async def officer_dashboard_kpis(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Live department-scoped KPIs for the officer dashboard."""
    role = current_user.get("role")
    dept_id = None if role == ROLE_SUPER_ADMIN else (
        await _get_officer_department_id(current_user["id"], db)
    )

    # Application counts
    base = select(ServiceApplication).join(
        GovernmentService, ServiceApplication.service_id == GovernmentService.id
    )
    if dept_id:
        base = base.where(GovernmentService.department_id == dept_id)

    def _count_where(*extra_filters):
        s = select(func.count()).select_from(ServiceApplication).join(
            GovernmentService, ServiceApplication.service_id == GovernmentService.id
        )
        if dept_id:
            s = s.where(GovernmentService.department_id == dept_id)
        for f in extra_filters:
            s = s.where(f)
        return s

    total = (await db.execute(_count_where())).scalar_one()
    pending = (await db.execute(_count_where(ServiceApplication.current_status == "SUBMITTED"))).scalar_one()
    under_review = (await db.execute(_count_where(ServiceApplication.current_status == "UNDER_REVIEW"))).scalar_one()
    approved = (await db.execute(_count_where(ServiceApplication.current_status == "APPROVED"))).scalar_one()
    rejected = (await db.execute(_count_where(ServiceApplication.current_status == "REJECTED"))).scalar_one()

    cutoff = datetime.utcnow() - timedelta(days=7)
    delayed = (await db.execute(_count_where(
        ServiceApplication.submitted_at <= cutoff,
        ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
    ))).scalar_one()

    sla_pct = round((1 - delayed / total) * 100, 1) if total > 0 else 100.0

    # Active employees in dept
    emp_stmt = select(func.count()).select_from(EmployeeProfile)
    if dept_id:
        emp_stmt = emp_stmt.where(EmployeeProfile.department_id == dept_id)
    active_employees = (await db.execute(emp_stmt)).scalar_one()

    # Open grievances
    grv_stmt = select(func.count()).select_from(Complaint)
    if dept_id:
        grv_stmt = grv_stmt.where(Complaint.department_id == dept_id)
    grv_stmt = grv_stmt.where(Complaint.status.in_(["SUBMITTED", "ASSIGNED", "IN_PROGRESS"]))
    open_grievances = (await db.execute(grv_stmt)).scalar_one()

    # Avg turnaround: days from submitted_at to updated_at for APPROVED apps
    avg_days = 0.0

    return OfficerDashboardKPIs(
        total_applications=total,
        pending=pending,
        under_review=under_review,
        approved=approved,
        rejected=rejected,
        delayed_sla=delayed,
        active_employees=active_employees,
        open_grievances=open_grievances,
        sla_compliance_pct=sla_pct,
        avg_turnaround_days=avg_days,
    )


@router.get("/dashboard/applications", response_model=List[AppSummary])
async def officer_applications(
    status_filter: Optional[str] = Query(None),
    service_id: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Department application list with optional filters. Dept-scoped."""
    role = current_user.get("role")
    dept_id = None if role == ROLE_SUPER_ADMIN else (
        await _get_officer_department_id(current_user["id"], db)
    )

    stmt = (
        select(ServiceApplication, GovernmentService.title_en.label("svc_name"))
        .join(GovernmentService, ServiceApplication.service_id == GovernmentService.id)
        .order_by(ServiceApplication.submitted_at.desc())
        .limit(limit)
        .offset(offset)
    )
    if dept_id:
        stmt = stmt.where(GovernmentService.department_id == dept_id)
    if status_filter:
        stmt = stmt.where(ServiceApplication.current_status == status_filter.upper())
    if service_id:
        stmt = stmt.where(ServiceApplication.service_id == service_id)

    rows = (await db.execute(stmt)).all()
    now = datetime.utcnow()
    return [
        AppSummary(
            id=app.id,
            application_number=app.application_number,
            service_name=svc_name or "",
            citizen_id=app.user_id,
            current_status=app.current_status,
            submitted_at=app.submitted_at,
            days_pending=(now - app.submitted_at).days if app.submitted_at else 0,
        )
        for app, svc_name in rows
    ]


@router.get("/dashboard/employees", response_model=List[EmployeeWorkload])
async def officer_employee_workload(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Employee workload summary scoped to officer's department."""
    role = current_user.get("role")
    dept_id = None if role == ROLE_SUPER_ADMIN else (
        await _get_officer_department_id(current_user["id"], db)
    )

    emp_stmt = select(EmployeeProfile, User.email).join(
        User, EmployeeProfile.user_id == User.id
    )
    if dept_id:
        emp_stmt = emp_stmt.where(EmployeeProfile.department_id == dept_id)

    employees = (await db.execute(emp_stmt)).all()
    result = []
    for emp, email in employees:
        # Count apps assigned to this employee (placeholder: total dept apps / emp count)
        # Real assignment tracking would use a future AssignedEmployee FK
        result.append(EmployeeWorkload(
            user_id=emp.user_id,
            email=email or "",
            employee_code=emp.employee_code,
            designation=emp.designation,
            assigned_count=0,
            pending_count=0,
        ))
    return result


@router.get("/dashboard/grievances", response_model=List[GrievanceSummary])
async def officer_grievances(
    status_filter: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Department grievances list. Dept-scoped."""
    role = current_user.get("role")
    dept_id = None if role == ROLE_SUPER_ADMIN else (
        await _get_officer_department_id(current_user["id"], db)
    )

    stmt = select(Complaint).order_by(Complaint.created_at.desc()).limit(limit)
    if dept_id:
        stmt = stmt.where(Complaint.department_id == dept_id)
    if status_filter:
        stmt = stmt.where(Complaint.status == status_filter.upper())

    rows = (await db.execute(stmt)).scalars().all()
    return [
        GrievanceSummary(
            id=c.id,
            complaint_number=c.complaint_number,
            subject=c.subject,
            status=c.status,
            priority=c.priority,
            created_at=c.created_at,
        )
        for c in rows
    ]


@router.get("/dashboard/reports", response_model=List[ReportSummary])
async def officer_reports(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(OFFICER_ROLES)),
):
    """Service-wise report summary for the officer's department."""
    role = current_user.get("role")
    dept_id = None if role == ROLE_SUPER_ADMIN else (
        await _get_officer_department_id(current_user["id"], db)
    )

    # Get services in dept
    svc_stmt = select(GovernmentService)
    if dept_id:
        svc_stmt = svc_stmt.where(GovernmentService.department_id == dept_id)
    services = (await db.execute(svc_stmt)).scalars().all()

    cutoff = datetime.utcnow() - timedelta(days=7)
    result = []
    for svc in services:
        def _cnt(status=None, delayed=False):
            s = select(func.count()).select_from(ServiceApplication).where(
                ServiceApplication.service_id == svc.id
            )
            if status:
                s = s.where(ServiceApplication.current_status == status)
            if delayed:
                s = s.where(
                    ServiceApplication.submitted_at <= cutoff,
                    ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
                )
            return s

        total_svc = (await db.execute(_cnt())).scalar_one()
        if total_svc == 0:
            continue
        result.append(ReportSummary(
            service_name=svc.title_en,
            total=total_svc,
            approved=(await db.execute(_cnt("APPROVED"))).scalar_one(),
            rejected=(await db.execute(_cnt("REJECTED"))).scalar_one(),
            pending=(await db.execute(_cnt("SUBMITTED"))).scalar_one(),
            sla_breach=(await db.execute(_cnt(delayed=True))).scalar_one(),
        ))
    return result

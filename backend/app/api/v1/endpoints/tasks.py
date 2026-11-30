"""
GovAI Nexus - Tasks, Workflow & Analytics Endpoints (Phase 4 DB-backed)
Replaces in-memory TASKS_DB with real SQLAlchemy Task queries.
"""
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from backend.app.database.session import get_db
from backend.app.database.models import (
    Task, User, GovernmentService, ServiceApplication,
    Complaint, FraudAlert, District, CitizenProfile,
)
from backend.app.schemas.gov_schemas import (
    TaskCreateRequest, TaskResponse,
    CitizenDashboardKPIs, EmployeeDashboardKPIs, OfficerDashboardKPIs, AdminDashboardKPIs
)
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN
)

router = APIRouter(tags=["Tasks & Dashboard Analytics"])

EMPLOYEE_ROLES = [ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN]


def _task_to_response(t: Task) -> TaskResponse:
    return TaskResponse(
        id=t.id,
        title=t.title,
        description=t.description or "",
        assigned_to_name=t.assigned_to_name,
        status=t.status,
        priority=t.priority,
        due_date=t.due_date,
        created_at=t.created_at,
    )


# ==============================================================================
# Tasks — DB-backed
# ==============================================================================

@router.get("/tasks", response_model=List[TaskResponse])
async def list_tasks(
    status_filter: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Returns tasks visible to the authenticated user.
    Employees see tasks assigned to them. Officers/Admins see all.
    """
    stmt = select(Task).order_by(Task.created_at.desc())

    user_role = current_user.get("role", "")
    if user_role == ROLE_EMPLOYEE:
        stmt = stmt.where(Task.assigned_to_user_id == current_user["id"])

    if status_filter:
        stmt = stmt.where(Task.status == status_filter.upper())

    rows = (await db.execute(stmt)).scalars().all()
    return [_task_to_response(t) for t in rows]


@router.post("/tasks", response_model=TaskResponse, status_code=201)
async def create_task(
    payload: TaskCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(EMPLOYEE_ROLES)),
):
    """Creates a new operational task."""
    task = Task(
        id=str(uuid.uuid4()),
        title=payload.title,
        description=payload.description,
        assigned_to_name=payload.assigned_to_user_id,  # frontend passes free-text name here
        assigned_to_user_id=None,
        created_by_user_id=current_user["id"],
        status="TODO",
        priority=payload.priority.upper(),
        due_date=payload.due_date,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(task)
    return _task_to_response(task)


@router.patch("/tasks/{task_id}", response_model=TaskResponse)
async def update_task_status(
    task_id: str,
    status: str = Query(..., description="New task status"),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(EMPLOYEE_ROLES)),
):
    """Advances a task through the workflow."""
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")
    task.status = status.upper()
    task.updated_at = datetime.utcnow()
    return _task_to_response(task)


# ==============================================================================
# Dashboard stub endpoints (backward-compat — analytics/employee is live in Phase 4)
# ==============================================================================

@router.get("/analytics/citizen", response_model=CitizenDashboardKPIs)
async def get_citizen_kpis():
    """Stub — citizen dashboard now served by /citizen/dashboard."""
    return CitizenDashboardKPIs(total_applications=0, under_review=0, approved=0, active_complaints=0)


@router.get("/analytics/officer", response_model=OfficerDashboardKPIs)
async def get_officer_kpis(db: AsyncSession = Depends(get_db)):
    """Statewide officer KPIs counted from the database."""
    async def _count(model, *where):
        stmt = select(func.count()).select_from(model)
        for clause in where:
            stmt = stmt.where(clause)
        return (await db.execute(stmt)).scalar_one()

    DECIDED = ["APPROVED", "REJECTED", "COMPLETED"]
    total_apps = await _count(ServiceApplication)

    # SLA compliance = share of decided applications closed within the service's
    # published processing time, measured from submission to last update. There is
    # no stored breach flag, so this is computed rather than assumed; with nothing
    # decided yet it reports 0 instead of a flattering placeholder.
    decided_rows = (await db.execute(
        select(
            ServiceApplication.submitted_at,
            ServiceApplication.last_updated_at,
            GovernmentService.processing_time_days,
        )
        .join(GovernmentService, ServiceApplication.service_id == GovernmentService.id)
        .where(ServiceApplication.current_status.in_(DECIDED))
    )).all()

    on_time = 0
    for submitted, updated, allowed_days in decided_rows:
        if not submitted or not updated or not allowed_days:
            continue
        if (updated - submitted).days <= allowed_days:
            on_time += 1
    sla_rate = round((on_time / len(decided_rows)) * 100, 2) if decided_rows else 0.0

    district_rows = (await db.execute(
        select(District.name_en, func.count(ServiceApplication.id))
        .select_from(ServiceApplication)
        .join(District, ServiceApplication.district_id == District.id)
        .group_by(District.name_en)
        .order_by(func.count(ServiceApplication.id).desc())
        .limit(10)
    )).all()

    return OfficerDashboardKPIs(
        statewide_applications=total_apps,
        sla_compliance_rate=sla_rate,
        open_complaints_count=await _count(
            Complaint, Complaint.status.notin_(["RESOLVED", "CLOSED"])
        ),
        active_fraud_alerts=await _count(
            FraudAlert,
            FraudAlert.investigation_status.notin_(["RESOLVED", "CLOSED", "DISMISSED"]),
        ),
        district_breakdown=[
            {"district": name, "applications": count} for name, count in district_rows
        ],
    )


@router.get("/analytics/admin", response_model=AdminDashboardKPIs)
async def get_admin_kpis(db: AsyncSession = Depends(get_db)):
    """Platform-wide admin KPIs counted from the database."""
    async def _count(model, *where):
        stmt = select(func.count()).select_from(model)
        for clause in where:
            stmt = stmt.where(clause)
        return (await db.execute(stmt)).scalar_one()

    db_ok = True
    try:
        await db.execute(select(1))
    except Exception:  # noqa: BLE001 — surfaced as a status string, not raised
        db_ok = False

    return AdminDashboardKPIs(
        total_users=await _count(User),
        active_citizens=await _count(
            User, User.user_type == "citizen", User.is_active == True  # noqa: E712
        ),
        active_employees=await _count(
            User,
            User.user_type.in_(["employee", "officer", "hod"]),
            User.is_active == True,  # noqa: E712
        ),
        active_services=await _count(
            GovernmentService, GovernmentService.is_active == True  # noqa: E712
        ),
        system_health="OPTIMAL" if db_ok else "DEGRADED",
        database_status="CONNECTED" if db_ok else "UNAVAILABLE",
    )

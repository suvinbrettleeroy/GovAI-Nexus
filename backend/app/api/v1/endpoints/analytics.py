"""
GovAI Nexus - Governance Analytics Endpoints

Every figure below is counted from the database. Where a metric cannot be
derived from recorded data (kiosk counts, infrastructure health indices,
"AI recommendations"), the field is omitted rather than estimated: a government
dashboard that invents plausible numbers is worse than one that shows fewer.
"""
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    Complaint, Department, District, GovernmentService, ServiceApplication, User,
)

router = APIRouter(prefix="/analytics", tags=["Governance Analytics"])

DECIDED = ["APPROVED", "REJECTED", "COMPLETED"]
APPROVED = ["APPROVED", "COMPLETED"]
PENDING = ["SUBMITTED", "UNDER_REVIEW"]


async def _count(db: AsyncSession, model, *where) -> int:
    stmt = select(func.count()).select_from(model)
    for clause in where:
        stmt = stmt.where(clause)
    return (await db.execute(stmt)).scalar_one()


async def _sla_rate(db: AsyncSession, department_id: Optional[str] = None) -> float:
    """Share of decided applications closed within the service's published days.

    There is no stored breach flag, so this is computed from the submission and
    decision timestamps. Returns 0.0 when nothing has been decided yet.
    """
    stmt = (
        select(
            ServiceApplication.submitted_at,
            ServiceApplication.last_updated_at,
            GovernmentService.processing_time_days,
        )
        .join(GovernmentService, ServiceApplication.service_id == GovernmentService.id)
        .where(ServiceApplication.current_status.in_(DECIDED))
    )
    if department_id:
        stmt = stmt.where(GovernmentService.department_id == department_id)

    rows = (await db.execute(stmt)).all()
    if not rows:
        return 0.0
    on_time = sum(
        1
        for submitted, updated, days in rows
        if submitted and updated and days and (updated - submitted).days <= days
    )
    return round((on_time / len(rows)) * 100, 2)


@router.get("/governance")
async def get_statewide_governance(db: AsyncSession = Depends(get_db)):
    """Statewide executive summary, counted from recorded applications."""
    total = await _count(db, ServiceApplication)
    approved = await _count(db, ServiceApplication, ServiceApplication.current_status.in_(APPROVED))
    pending = await _count(db, ServiceApplication, ServiceApplication.current_status.in_(PENDING))
    rejected = await _count(db, ServiceApplication, ServiceApplication.current_status == "REJECTED")

    return {
        "state": "Tamil Nadu",
        "kpi_overview": {
            "total_applications": total,
            "approved_total": approved,
            "pending_total": pending,
            "rejected_total": rejected,
            "approval_percentage": round((approved / total) * 100, 2) if total else 0.0,
            "statewide_sla_compliance": await _sla_rate(db),
            "total_active_complaints": await _count(
                db, Complaint, Complaint.status.notin_(["RESOLVED", "CLOSED"])
            ),
            "total_active_districts": await _count(db, District),
            "total_active_departments": await _count(
                db, Department, Department.is_active == True  # noqa: E712
            ),
            "total_active_services": await _count(
                db, GovernmentService, GovernmentService.is_active == True  # noqa: E712
            ),
            "total_registered_users": await _count(db, User),
        },
        "basis": "Counted from recorded applications in this deployment.",
    }


@router.get("/departments")
async def get_department_analytics(
    department: Optional[str] = Query(None, description="Filter by department name"),
    db: AsyncSession = Depends(get_db),
):
    """Per-department application volume and SLA adherence."""
    stmt = select(Department).where(Department.is_active == True)  # noqa: E712
    if department:
        stmt = stmt.where(Department.name_en.ilike(f"%{department}%"))
    departments = (await db.execute(stmt)).scalars().all()

    out: List[Dict[str, Any]] = []
    for dept in departments:
        svc_ids = (await db.execute(
            select(GovernmentService.id).where(GovernmentService.department_id == dept.id)
        )).scalars().all()

        if svc_ids:
            in_dept = ServiceApplication.service_id.in_(svc_ids)
            total = await _count(db, ServiceApplication, in_dept)
            approved = await _count(db, ServiceApplication, in_dept, ServiceApplication.current_status.in_(APPROVED))
            pending = await _count(db, ServiceApplication, in_dept, ServiceApplication.current_status.in_(PENDING))
            rejected = await _count(db, ServiceApplication, in_dept, ServiceApplication.current_status == "REJECTED")
        else:
            total = approved = pending = rejected = 0

        out.append({
            "dept_id": dept.id,
            "code": dept.code,
            "name_en": dept.name_en,
            "name_ta": dept.name_ta,
            "service_count": len(svc_ids),
            "total_applications": total,
            "approved_count": approved,
            "pending_count": pending,
            "rejected_count": rejected,
            "sla_compliance_rate": await _sla_rate(db, dept.id),
            "active_complaints": await _count(
                db, Complaint,
                Complaint.department_id == dept.id,
                Complaint.status.notin_(["RESOLVED", "CLOSED"]),
            ) if hasattr(Complaint, "department_id") else 0,
        })

    out.sort(key=lambda d: d["total_applications"], reverse=True)
    return out


@router.get("/districts")
async def get_district_analytics(
    district: Optional[str] = Query(None, description="Filter by district name"),
    db: AsyncSession = Depends(get_db),
):
    """Per-district application volume."""
    stmt = select(District)
    if district:
        stmt = stmt.where(District.name_en.ilike(f"%{district}%"))
    districts = (await db.execute(stmt)).scalars().all()

    out: List[Dict[str, Any]] = []
    for d in districts:
        in_district = ServiceApplication.district_id == d.id
        total = await _count(db, ServiceApplication, in_district)
        approved = await _count(db, ServiceApplication, in_district, ServiceApplication.current_status.in_(APPROVED))
        out.append({
            "district_id": d.id,
            "name_en": d.name_en,
            "name_ta": d.name_ta,
            "total_applications": total,
            "approved_count": approved,
            "approved_rate": round((approved / total) * 100, 2) if total else 0.0,
            "pending_count": await _count(
                db, ServiceApplication, in_district,
                ServiceApplication.current_status.in_(PENDING),
            ),
        })

    out.sort(key=lambda r: r["total_applications"], reverse=True)
    return out


@router.get("/services")
async def get_services_analytics(db: AsyncSession = Depends(get_db)):
    """Per-service demand, ordered by application volume."""
    rows = (await db.execute(
        select(
            GovernmentService.id,
            GovernmentService.title_en,
            GovernmentService.title_ta,
            GovernmentService.category,
            GovernmentService.processing_time_days,
            func.count(ServiceApplication.id),
        )
        .outerjoin(ServiceApplication, ServiceApplication.service_id == GovernmentService.id)
        .where(GovernmentService.is_active == True)  # noqa: E712
        .group_by(GovernmentService.id)
        .order_by(func.count(ServiceApplication.id).desc())
    )).all()

    return {
        "total_active_services": len(rows),
        "services": [
            {
                "service_id": sid,
                "title_en": title_en,
                "title_ta": title_ta,
                "category": category,
                "processing_time_days": days,
                "total_applications": count,
            }
            for sid, title_en, title_ta, category, days, count in rows
        ],
    }


@router.get("/applications")
async def get_applications_analytics(db: AsyncSession = Depends(get_db)):
    """Application lifecycle funnel from recorded statuses."""
    total = await _count(db, ServiceApplication)

    async def stage(label: str, *where) -> Dict[str, Any]:
        n = await _count(db, ServiceApplication, *where)
        return {
            "stage": label,
            "count": n,
            "percentage": round((n / total) * 100, 1) if total else 0.0,
        }

    return {
        "total_received": total,
        "stages": [
            await stage("Submitted", ServiceApplication.current_status == "SUBMITTED"),
            await stage("Under Review", ServiceApplication.current_status == "UNDER_REVIEW"),
            await stage("Approved", ServiceApplication.current_status.in_(APPROVED)),
            await stage("Rejected", ServiceApplication.current_status == "REJECTED"),
        ],
        # Submission channel is not recorded on applications, so no split is reported.
        "basis": "Counted from recorded applications in this deployment.",
    }


@router.get("/complaints")
async def get_complaints_analytics(db: AsyncSession = Depends(get_db)):
    """Grievance volume and resolution counts."""
    total = await _count(db, Complaint)
    resolved = await _count(db, Complaint, Complaint.status.in_(["RESOLVED", "CLOSED"]))
    open_count = await _count(db, Complaint, Complaint.status.notin_(["RESOLVED", "CLOSED"]))

    by_status = (await db.execute(
        select(Complaint.status, func.count(Complaint.id)).group_by(Complaint.status)
    )).all()

    return {
        "total_grievances_logged": total,
        "resolved_count": resolved,
        "open_count": open_count,
        "resolution_rate": round((resolved / total) * 100, 2) if total else 0.0,
        "by_status": [{"status": s, "count": c} for s, c in by_status],
        "basis": "Counted from recorded grievances in this deployment.",
    }


@router.get("/workload")
async def get_workload_analytics(db: AsyncSession = Depends(get_db)):
    """Assigned application load per employee."""
    rows = (await db.execute(
        select(ServiceApplication.assigned_employee_id, func.count(ServiceApplication.id))
        .where(ServiceApplication.assigned_employee_id.isnot(None))
        .group_by(ServiceApplication.assigned_employee_id)
        .order_by(func.count(ServiceApplication.id).desc())
    )).all()

    assigned_total = sum(c for _, c in rows)
    unassigned = await _count(db, ServiceApplication, ServiceApplication.assigned_employee_id.is_(None))

    return {
        "assigned_total": assigned_total,
        "unassigned_total": unassigned,
        "staff_with_load": len(rows),
        "average_per_staff": round(assigned_total / len(rows), 2) if rows else 0.0,
        "distribution": [
            {"employee_id": emp_id, "assigned_applications": count} for emp_id, count in rows
        ],
    }

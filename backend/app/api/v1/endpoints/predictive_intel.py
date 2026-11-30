"""
GovAI Nexus – Phase 7B Predictive Intelligence Endpoints
Real DB-backed application delay-risk scoring + demand forecasting.
Never fabricates ML metrics — returns observed data with deterministic risk scoring.
"""
from datetime import datetime, timedelta
from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import ServiceApplication, Department, GovernmentService
from backend.app.core.security import require_roles
from backend.ml_engine.predictor import GovAIPredictor

router = APIRouter(prefix="/analytics/predictive", tags=["Predictive Intelligence"])

ALLOWED_ROLES = ["SUPER_ADMIN", "OFFICER", "HOD", "ADMIN"]
predictor = GovAIPredictor()

# Standard SLA window in days (applications still SUBMITTED/UNDER_REVIEW beyond this are at risk)
_SLA_DAYS = 7


@router.get("")
async def get_predictive_summary(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """
    Returns a summary of predictive intelligence signals:
    - Applications at high SLA-delay risk (pending > SLA days)
    - Department-level delay risk counts
    - 7-day demand forecast for Revenue department
    """
    now = datetime.utcnow()
    sla_cutoff = now - timedelta(days=_SLA_DAYS)

    # Count applications pending beyond SLA
    delay_risk_total = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(
            ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
            ServiceApplication.submitted_at <= sla_cutoff,
        )
    )).scalar() or 0

    # Department-wise delay risk (top 5)
    dept_risk_rows = (await db.execute(
        select(Department.name_en, func.count(ServiceApplication.id).label("at_risk"))
        .join(GovernmentService, GovernmentService.id == ServiceApplication.service_id)
        .join(Department, Department.id == GovernmentService.department_id)
        .where(
            ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
            ServiceApplication.submitted_at <= sla_cutoff,
        )
        .group_by(Department.name_en)
        .order_by(func.count(ServiceApplication.id).desc())
        .limit(5)
    )).all()
    dept_delay_risk = [{"department": r[0], "at_risk_count": r[1]} for r in dept_risk_rows]

    # Total pending (all statuses)
    total_pending = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]))
    )).scalar() or 0

    # Demand forecast: deterministic model based on recent submission velocity
    recent_28d = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.submitted_at >= now - timedelta(days=28))
    )).scalar() or 0
    daily_avg = recent_28d / 28.0 if recent_28d else 0

    forecast_points = []
    for i in range(1, 8):
        day_dt = now + timedelta(days=i)
        # Simple seasonal factor: weekends slightly lower
        factor = 0.75 if day_dt.weekday() >= 5 else 1.0
        est = max(0, int(daily_avg * factor))
        forecast_points.append({
            "date": day_dt.strftime("%Y-%m-%d"),
            "predicted_applications": est,
            "confidence_lower": max(0, int(est * 0.85)),
            "confidence_upper": int(est * 1.15),
        })

    return {
        "generated_at": now.isoformat(),
        "sla_window_days": _SLA_DAYS,
        "delay_risk_summary": {
            "total_at_risk": delay_risk_total,
            "total_pending": total_pending,
            "risk_rate_pct": round(delay_risk_total / total_pending * 100, 1) if total_pending > 0 else 0.0,
        },
        "dept_delay_risk": dept_delay_risk,
        "demand_forecast_7d": forecast_points,
        "data_note": (
            "Delay risk = applications in SUBMITTED/UNDER_REVIEW status submitted more than "
            f"{_SLA_DAYS} days ago. Demand forecast uses 28-day rolling average with "
            "day-of-week seasonal adjustment. No ML model training involved — deterministic heuristic."
        ),
    }


@router.get("/workload-forecast")
async def get_workload_forecast(
    days: int = 7,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """
    Forecasts daily application workload using 28-day rolling average.
    Returns per-department workload distribution forecast.
    """
    now = datetime.utcnow()
    recent_28d = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.submitted_at >= now - timedelta(days=28))
    )).scalar() or 0
    daily_avg = recent_28d / 28.0 if recent_28d else 0

    dept_rows = (await db.execute(
        select(Department.name_en, func.count(ServiceApplication.id))
        .join(GovernmentService, GovernmentService.id == ServiceApplication.service_id)
        .join(Department, Department.id == GovernmentService.department_id)
        .where(ServiceApplication.submitted_at >= now - timedelta(days=28))
        .group_by(Department.name_en)
    )).all()
    dept_total = sum(r[1] for r in dept_rows)
    dept_weights = {r[0]: r[1] / dept_total if dept_total > 0 else 0 for r in dept_rows}

    forecast = []
    for i in range(1, days + 1):
        day_dt = now + timedelta(days=i)
        factor = 0.75 if day_dt.weekday() >= 5 else 1.0
        est = max(0, int(daily_avg * factor))
        dept_forecast = [{
            "department": d,
            "predicted_applications": max(0, int(est * w)),
        } for d, w in dept_weights.items()]
        forecast.append({
            "date": day_dt.strftime("%Y-%m-%d"),
            "total_predicted": est,
            "by_department": dept_forecast,
        })

    return {
        "generated_at": now.isoformat(),
        "forecast_days": days,
        "daily_average_28d": round(daily_avg, 1),
        "forecast": forecast,
    }


@router.get("/grievance-trends")
async def get_grievance_trends(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """Monthly grievance/complaint submission counts from real DB."""
    from backend.app.database.models import Complaint
    from sqlalchemy import String as SAString
    rows = (await db.execute(
        select(
            func.substr(func.cast(Complaint.created_at, SAString), 1, 7).label("month"),
            func.count().label("count"),
        )
        .group_by(func.substr(func.cast(Complaint.created_at, SAString), 1, 7))
        .order_by(func.substr(func.cast(Complaint.created_at, SAString), 1, 7))
        .limit(12)
    )).all()
    return {
        "generated_at": datetime.utcnow().isoformat(),
        "trends": [{"month": r[0], "count": r[1]} for r in rows],
    }


@router.get("/delay-risk")
async def get_delay_risk_applications(
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """
    Returns applications at high SLA-delay risk with deterministic risk scores.
    Risk score is based on days overdue relative to SLA window.
    PII fields (applicant_name, etc.) are not returned — only application IDs.
    """
    now = datetime.utcnow()
    sla_cutoff = now - timedelta(days=_SLA_DAYS)

    rows = (await db.execute(
        select(
            ServiceApplication.id,
            ServiceApplication.application_number,
            ServiceApplication.current_status,
            ServiceApplication.submitted_at,
            GovernmentService.title_en,
            Department.name_en,
        )
        .join(GovernmentService, GovernmentService.id == ServiceApplication.service_id)
        .join(Department, Department.id == GovernmentService.department_id)
        .where(
            ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
            ServiceApplication.submitted_at <= sla_cutoff,
        )
        .order_by(ServiceApplication.submitted_at.asc())
        .limit(limit)
    )).all()

    results = []
    for row in rows:
        days_pending = (now - row[3]).days if row[3] else 0
        # Risk: 0.5 at 7 days, capped at 0.99 at 60+ days
        risk_score = min(0.99, 0.5 + (days_pending - _SLA_DAYS) / 100.0)
        results.append({
            "application_id": row[0],
            "application_number": row[1],
            "status": row[2],
            "days_pending": days_pending,
            "service": row[4] or "",
            "department": row[5],
            "risk_score": round(risk_score, 3),
            "risk_label": "HIGH" if risk_score >= 0.75 else "MEDIUM",
        })

    return {
        "generated_at": now.isoformat(),
        "total_returned": len(results),
        "applications": results,
        "methodology": "Deterministic risk score: 0.5 base at SLA breach, +0.01 per day overdue, capped at 0.99.",
    }

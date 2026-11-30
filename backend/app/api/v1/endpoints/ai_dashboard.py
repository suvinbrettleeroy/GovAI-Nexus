"""
GovAI Nexus – Phase 7 AI & Analytics Dashboard
Real DB-backed KPI aggregations: applications, complaints, documents,
AI queries, knowledge chunks, ML predictions, fraud alerts.
"""
from datetime import datetime, timedelta
from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    ServiceApplication,
    Complaint,
    ApplicationDocument,
    KnowledgeDocument,
    DocumentChunk,
    AIMessage,
    AIConversation,
    PredictionResult,
    FraudAlert,
    CitizenFeedback,
    GovernmentScheme,
    GovernmentService,
    Department,
)
from backend.app.core.security import require_roles

router = APIRouter(prefix="/analytics/ai-dashboard", tags=["AI Analytics Dashboard"])

ALLOWED_ROLES = ["SUPER_ADMIN", "OFFICER", "HOD", "ADMIN"]


@router.get("")
async def get_ai_dashboard_kpis(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """Real DB-backed KPI summary for the AI & Analytics Centre dashboard."""
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)

    # --- Application KPIs ---
    total_apps = (await db.execute(select(func.count()).select_from(ServiceApplication))).scalar() or 0

    pending_apps = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]))
    )).scalar() or 0

    approved_apps = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.current_status == "APPROVED")
    )).scalar() or 0

    processing_rate = round(approved_apps / total_apps * 100, 1) if total_apps > 0 else 0.0

    recent_apps = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.submitted_at >= thirty_days_ago)
    )).scalar() or 0

    # --- Application status distribution ---
    status_rows = (await db.execute(
        select(ServiceApplication.current_status, func.count())
        .group_by(ServiceApplication.current_status)
    )).all()
    status_distribution = [{"status": r[0], "count": r[1]} for r in status_rows]

    # --- Complaint/Grievance KPIs ---
    total_complaints = (await db.execute(select(func.count()).select_from(Complaint))).scalar() or 0
    open_complaints = (await db.execute(
        select(func.count()).select_from(Complaint)
        .where(Complaint.status.in_(["OPEN", "IN_PROGRESS"]))
    )).scalar() or 0

    # --- Document KPIs ---
    indexed_docs = (await db.execute(select(func.count()).select_from(KnowledgeDocument))).scalar() or 0
    total_chunks = (await db.execute(select(func.count()).select_from(DocumentChunk))).scalar() or 0
    app_docs_total = (await db.execute(select(func.count()).select_from(ApplicationDocument))).scalar() or 0

    # --- AI Query KPIs ---
    total_ai_messages = (await db.execute(select(func.count()).select_from(AIMessage))).scalar() or 0
    total_conversations = (await db.execute(select(func.count()).select_from(AIConversation))).scalar() or 0

    # --- ML Prediction KPIs ---
    total_predictions = (await db.execute(select(func.count()).select_from(PredictionResult))).scalar() or 0

    # --- Fraud Alert KPIs ---
    total_fraud_alerts = (await db.execute(select(func.count()).select_from(FraudAlert))).scalar() or 0
    open_fraud_alerts = (await db.execute(
        select(func.count()).select_from(FraudAlert)
        .where(FraudAlert.investigation_status.in_(["NEW", "UNDER_INVESTIGATION"]))
    )).scalar() or 0

    # --- Scheme / Service counts ---
    active_schemes = (await db.execute(
        select(func.count()).select_from(GovernmentScheme)
        .where(GovernmentScheme.is_active == True)
    )).scalar() or 0
    active_services = (await db.execute(
        select(func.count()).select_from(GovernmentService)
        .where(GovernmentService.is_active == True)
    )).scalar() or 0
    active_departments = (await db.execute(
        select(func.count()).select_from(Department)
        .where(Department.is_active == True)
    )).scalar() or 0

    # --- Sentiment KPIs ---
    total_feedback = (await db.execute(select(func.count()).select_from(CitizenFeedback))).scalar() or 0
    positive_feedback = (await db.execute(
        select(func.count()).select_from(CitizenFeedback)
        .where(CitizenFeedback.detected_sentiment == "POSITIVE")
    )).scalar() or 0
    positive_rate = round(positive_feedback / total_feedback * 100, 1) if total_feedback > 0 else 0.0

    # --- Department-wise application distribution (top 8) ---
    dept_app_rows = (await db.execute(
        select(Department.name_en, func.count(ServiceApplication.id))
        .join(GovernmentService, GovernmentService.id == ServiceApplication.service_id)
        .join(Department, Department.id == GovernmentService.department_id)
        .group_by(Department.name_en)
        .order_by(func.count(ServiceApplication.id).desc())
        .limit(8)
    )).all()
    dept_application_volume = [{"department": r[0], "count": r[1]} for r in dept_app_rows]

    return {
        "generated_at": now.isoformat(),
        "data_window_days": 30,
        "kpi_cards": {
            "total_applications": total_apps,
            "total_applications_last_30d": recent_apps,
            "pending_backlog": pending_apps,
            "processing_rate_pct": processing_rate,
            "total_grievances": total_complaints,
            "open_grievances": open_complaints,
            "ai_queries_processed": total_ai_messages,
            "ai_conversations": total_conversations,
            "indexed_knowledge_documents": indexed_docs,
            "knowledge_chunks": total_chunks,
            "application_documents": app_docs_total,
            "ml_predictions_run": total_predictions,
            "fraud_alerts_total": total_fraud_alerts,
            "fraud_alerts_open": open_fraud_alerts,
            "active_schemes": active_schemes,
            "active_services": active_services,
            "active_departments": active_departments,
            "citizen_feedback_total": total_feedback,
            "positive_sentiment_pct": positive_rate,
        },
        "status_distribution": status_distribution,
        "dept_application_volume": dept_application_volume,
    }


@router.get("/application-trends")
async def get_application_trends(
    days: int = 30,
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """Monthly application submission counts from real DB for trend charts."""
    # Group by YYYY-MM using string slicing on SQLite's ISO timestamp
    from sqlalchemy import String as SAString
    rows = (await db.execute(
        select(
            func.substr(func.cast(ServiceApplication.submitted_at, SAString), 1, 7).label("month"),
            func.count().label("count"),
        )
        .group_by(func.substr(func.cast(ServiceApplication.submitted_at, SAString), 1, 7))
        .order_by(func.substr(func.cast(ServiceApplication.submitted_at, SAString), 1, 7))
        .limit(12)
    )).all()

    return {
        "trends": [{"month": r[0], "count": r[1]} for r in rows],
        "generated_at": datetime.utcnow().isoformat(),
    }


@router.get("/scheme-utilization")
async def get_scheme_utilization(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> List[Dict[str, Any]]:
    """Real scheme utilization: application counts per active scheme."""
    rows = (await db.execute(
        select(GovernmentScheme.title_en, func.count(ServiceApplication.id))
        .join(GovernmentService, GovernmentService.department_id == GovernmentScheme.department_id)
        .join(ServiceApplication, ServiceApplication.service_id == GovernmentService.id, isouter=True)
        .where(GovernmentScheme.is_active == True)
        .group_by(GovernmentScheme.title_en)
        .order_by(func.count(ServiceApplication.id).desc())
        .limit(10)
    )).all()
    return [{"scheme": r[0], "applications": r[1]} for r in rows]

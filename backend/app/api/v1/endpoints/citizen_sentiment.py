"""
GovAI Nexus – Phase 7B Citizen Sentiment Analytics Endpoints
Real DB-backed aggregation of CitizenFeedback.detected_sentiment.
Tamil + English; never exposes citizen PII.
"""
from datetime import datetime, timedelta
from typing import Any, Dict, List

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import String as SAString

from backend.app.database.session import get_db
from backend.app.database.models import CitizenFeedback, GovernmentService, Department
from backend.app.core.security import require_roles

router = APIRouter(prefix="/analytics/sentiment", tags=["Citizen Sentiment Analytics"])

ALLOWED_ROLES = ["SUPER_ADMIN", "OFFICER", "HOD", "ADMIN"]


@router.get("/summary")
@router.get("")
async def get_sentiment_summary(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """
    Returns aggregated citizen sentiment counts from CitizenFeedback table.
    Sentiment values: POSITIVE, NEUTRAL, NEGATIVE (or None if not analysed).
    Does not expose individual citizen records or PII.
    """
    now = datetime.utcnow()

    # Overall sentiment distribution
    rows = (await db.execute(
        select(CitizenFeedback.detected_sentiment, func.count().label("count"))
        .group_by(CitizenFeedback.detected_sentiment)
    )).all()

    total = sum(r[1] for r in rows)
    distribution = {r[0] or "UNANALYSED": r[1] for r in rows}

    positive = distribution.get("POSITIVE", 0)
    neutral = distribution.get("NEUTRAL", 0)
    negative = distribution.get("NEGATIVE", 0)

    # Average rating (1–5 stars)
    avg_rating = (await db.execute(select(func.avg(CitizenFeedback.rating)))).scalar()

    # Last 30 days counts
    thirty_ago = now - timedelta(days=30)
    recent_rows = (await db.execute(
        select(CitizenFeedback.detected_sentiment, func.count().label("count"))
        .where(CitizenFeedback.created_at >= thirty_ago)
        .group_by(CitizenFeedback.detected_sentiment)
    )).all()
    recent_total = sum(r[1] for r in recent_rows)
    recent_dist = {r[0] or "UNANALYSED": r[1] for r in recent_rows}

    return {
        "generated_at": now.isoformat(),
        "overall": {
            "total_feedback": total,
            "positive": positive,
            "neutral": neutral,
            "negative": negative,
            "positive_pct": round(positive / total * 100, 1) if total > 0 else 0.0,
            "neutral_pct": round(neutral / total * 100, 1) if total > 0 else 0.0,
            "negative_pct": round(negative / total * 100, 1) if total > 0 else 0.0,
            "average_star_rating": round(float(avg_rating), 2) if avg_rating else None,
        },
        "last_30_days": {
            "total_feedback": recent_total,
            "positive": recent_dist.get("POSITIVE", 0),
            "neutral": recent_dist.get("NEUTRAL", 0),
            "negative": recent_dist.get("NEGATIVE", 0),
        },
    }


@router.get("/by-department")
async def get_sentiment_by_department(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> List[Dict[str, Any]]:
    """
    Breaks down positive/negative sentiment per department.
    Citizen identity is never included.
    """
    rows = (await db.execute(
        select(
            Department.name_en,
            CitizenFeedback.detected_sentiment,
            func.count().label("count"),
        )
        .join(GovernmentService, GovernmentService.id == CitizenFeedback.service_id)
        .join(Department, Department.id == GovernmentService.department_id)
        .where(CitizenFeedback.detected_sentiment.isnot(None))
        .group_by(Department.name_en, CitizenFeedback.detected_sentiment)
        .order_by(Department.name_en)
    )).all()

    # Pivot to {dept: {POSITIVE: n, NEUTRAL: n, NEGATIVE: n, total: n}}
    dept_map: Dict[str, Dict[str, int]] = {}
    for dept, sentiment, count in rows:
        if dept not in dept_map:
            dept_map[dept] = {"POSITIVE": 0, "NEUTRAL": 0, "NEGATIVE": 0, "total": 0}
        dept_map[dept][sentiment] = dept_map[dept].get(sentiment, 0) + count
        dept_map[dept]["total"] += count

    result = []
    for dept, counts in dept_map.items():
        t = counts["total"]
        result.append({
            "department": dept,
            "total": t,
            "positive": counts["POSITIVE"],
            "neutral": counts["NEUTRAL"],
            "negative": counts["NEGATIVE"],
            "positive_pct": round(counts["POSITIVE"] / t * 100, 1) if t > 0 else 0.0,
        })
    result.sort(key=lambda x: x["total"], reverse=True)
    return result


@router.get("/trends")
async def get_sentiment_trends(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """Monthly sentiment trend (positive vs negative count per YYYY-MM)."""
    rows = (await db.execute(
        select(
            func.substr(func.cast(CitizenFeedback.created_at, SAString), 1, 7).label("month"),
            CitizenFeedback.detected_sentiment,
            func.count().label("count"),
        )
        .where(CitizenFeedback.detected_sentiment.isnot(None))
        .group_by(
            func.substr(func.cast(CitizenFeedback.created_at, SAString), 1, 7),
            CitizenFeedback.detected_sentiment,
        )
        .order_by(func.substr(func.cast(CitizenFeedback.created_at, SAString), 1, 7))
        .limit(60)
    )).all()

    months: Dict[str, Dict[str, int]] = {}
    for month, sentiment, count in rows:
        if month not in months:
            months[month] = {"POSITIVE": 0, "NEUTRAL": 0, "NEGATIVE": 0}
        months[month][sentiment] = months[month].get(sentiment, 0) + count

    trends = [
        {
            "month": m,
            "positive": v["POSITIVE"],
            "neutral": v["NEUTRAL"],
            "negative": v["NEGATIVE"],
            "total": v["POSITIVE"] + v["NEUTRAL"] + v["NEGATIVE"],
        }
        for m, v in sorted(months.items())
    ]

    return {
        "generated_at": datetime.utcnow().isoformat(),
        "trends": trends,
    }


@router.get("/trending-topics")
async def get_trending_topics(
    db: AsyncSession = Depends(get_db),
    _: Any = Depends(require_roles(ALLOWED_ROLES)),
) -> Dict[str, Any]:
    """
    Returns aggregated rating distribution as a proxy for trending feedback topics.
    Does not expose individual citizen content or PII.
    """
    rows = (await db.execute(
        select(CitizenFeedback.rating, func.count().label("count"))
        .group_by(CitizenFeedback.rating)
        .order_by(CitizenFeedback.rating.desc())
    )).all()

    total = sum(r[1] for r in rows)
    rating_dist = [{"rating_stars": r[0], "count": r[1], "pct": round(r[1] / total * 100, 1) if total > 0 else 0.0} for r in rows]

    return {
        "generated_at": datetime.utcnow().isoformat(),
        "total_feedback": total,
        "rating_distribution": rating_dist,
        "note": "Trending topic extraction requires free-text corpus. Returning rating distribution as aggregate signal.",
    }

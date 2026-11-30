"""
GovAI Nexus - Governance Analytics computation helpers.

This module holds only derivation logic. It deliberately contains no baseline,
sample or illustrative figures: every number served by the analytics endpoints
is computed from the database at request time. Where a metric cannot be derived
from stored data (kiosk counts, infrastructure health indices, staffing
baselines, growth projections) the field is omitted rather than estimated.
"""
from datetime import datetime
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

# Application lifecycle states as stored in service_applications.current_status.
STATUS_SUBMITTED = "SUBMITTED"
STATUS_UNDER_REVIEW = "UNDER_REVIEW"
STATUS_APPROVED = "APPROVED"
STATUS_REJECTED = "REJECTED"
STATUS_COMPLETED = "COMPLETED"

#: Statuses that represent a final decision on an application.
DECIDED_STATUSES: Tuple[str, ...] = (STATUS_APPROVED, STATUS_REJECTED, STATUS_COMPLETED)
#: Statuses that represent work still outstanding.
PENDING_STATUSES: Tuple[str, ...] = (STATUS_SUBMITTED, STATUS_UNDER_REVIEW)

#: Grievance states that are still demanding attention.
OPEN_COMPLAINT_STATUSES: Tuple[str, ...] = ("OPEN", "ESCALATED", "IN_PROGRESS", "INVESTIGATING")


def pct(numerator: float, denominator: float, digits: int = 2) -> float:
    """Percentage that returns 0.0 on an empty denominator.

    An empty denominator means "nothing measured yet", which must not be
    reported as a flattering 100%.
    """
    if not denominator:
        return 0.0
    return round((numerator / denominator) * 100, digits)


def elapsed_days(start: Optional[datetime], end: Optional[datetime]) -> Optional[float]:
    """Whole-day difference between two timestamps, or None if either is missing."""
    if not start or not end:
        return None
    return (end - start).total_seconds() / 86400.0


def average(values: Iterable[float], digits: int = 2) -> Optional[float]:
    """Mean of the given values, or None when there is nothing to average."""
    collected = [v for v in values if v is not None]
    if not collected:
        return None
    return round(sum(collected) / len(collected), digits)


def sla_compliance(rows: Sequence[Tuple[Optional[datetime], Optional[datetime], Optional[int]]]) -> float:
    """Share of decided applications closed within their service's allowed days.

    `rows` are (submitted_at, last_updated_at, processing_time_days) tuples for
    decided applications only. Rows missing a timestamp or an allowed duration
    are excluded from both sides of the ratio, so an unmeasurable application
    neither helps nor hurts the score. Returns 0.0 when nothing is measurable.
    """
    measurable = 0
    on_time = 0
    for submitted, updated, allowed_days in rows:
        if allowed_days is None:
            continue
        taken = elapsed_days(submitted, updated)
        if taken is None:
            continue
        measurable += 1
        if taken <= allowed_days:
            on_time += 1
    return pct(on_time, measurable)


def processing_days(rows: Sequence[Tuple[Optional[datetime], Optional[datetime]]]) -> Optional[float]:
    """Average days between submission and last update for decided applications."""
    return average(elapsed_days(start, end) for start, end in rows)


def funnel_stages(status_counts: Dict[str, int], total: int) -> List[Dict[str, Any]]:
    """Application lifecycle funnel built from real status counts."""
    pending = sum(status_counts.get(s, 0) for s in PENDING_STATUSES)
    stages = [
        ("Submitted", total),
        ("Under Review", status_counts.get(STATUS_UNDER_REVIEW, 0)),
        ("Approved", status_counts.get(STATUS_APPROVED, 0)),
        ("Rejected", status_counts.get(STATUS_REJECTED, 0)),
        ("Awaiting Action", pending),
    ]
    return [
        {"stage": name, "count": count, "percentage": pct(count, total)}
        for name, count in stages
    ]


def as_of() -> str:
    """Timestamp stamped on every analytics payload."""
    return datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

"""
GovAI Nexus - Phase 8 Mobile API Layer
Authenticated, DB-backed endpoints optimised for Expo React Native client.
Replaces Phase 5 in-memory stub entirely.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.security import require_roles
from backend.app.database.session import get_db
from backend.app.database.models import (
    RegisteredMobileDevice,
    Notification,
    NotificationPreference,
    ServiceApplication,
    GovernmentService,
    GovernmentScheme,
)

router = APIRouter(prefix="/mobile", tags=["Mobile Client API"])

_CITIZEN_ONLY = ["CITIZEN"]
_ALL_AUTHENTICATED = ["CITIZEN", "OFFICER", "HOD", "ADMIN", "SUPER_ADMIN"]


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------

class DeviceRegistrationRequest(BaseModel):
    device_token: str = Field(..., min_length=10, max_length=255)
    platform: str = Field(..., pattern="^(ANDROID|IOS)$")
    device_model: Optional[str] = Field(None, max_length=100)
    os_version: Optional[str] = Field(None, max_length=50)
    app_version: Optional[str] = Field("1.0.0", max_length=50)


class DeviceUnregisterRequest(BaseModel):
    device_token: str


class NotificationPreferenceItem(BaseModel):
    channel: str           # IN_APP, PUSH, SMS, EMAIL
    event_type: str        # APPLICATION_UPDATE, SCHEME_ALERT, RENEWAL_REMINDER, GRIEVANCE_UPDATE, GENERAL
    is_enabled: bool


# ---------------------------------------------------------------------------
# GET /mobile/home  — authenticated dashboard summary
# ---------------------------------------------------------------------------

@router.get("/home")
async def get_mobile_home(
    lang: str = "en",
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Consolidated home payload: application summary + unread notifications count."""
    user_id = current_user["id"]
    is_ta = lang == "ta"

    # Active applications count
    active_count = (await db.execute(
        select(ServiceApplication).where(
            ServiceApplication.user_id == user_id,
            ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]),
        )
    )).scalars().all()

    # Recent applications (up to 5)
    recent_apps = (await db.execute(
        select(ServiceApplication)
        .where(ServiceApplication.user_id == user_id)
        .order_by(ServiceApplication.submitted_at.desc())
        .limit(5)
    )).scalars().all()

    # Unread notification count
    unread_count = (await db.execute(
        select(Notification).where(
            Notification.user_id == user_id,
            Notification.is_read == False,
        )
    )).scalars().all()

    name = current_user.get("email", "").split("@")[0]
    greeting = f"வணக்கம், {name}" if is_ta else f"Welcome, {name}"

    return {
        "greeting": greeting,
        "user_id": user_id,
        "active_applications": len(active_count),
        "unread_notifications": len(unread_count),
        "recent_applications": [
            {
                "id": app.id,
                "application_number": app.application_number,
                "service_id": app.service_id,
                "current_status": app.current_status,
                "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
            }
            for app in recent_apps
        ],
        "offline_sync_ttl_seconds": 3600,
        "lang": lang,
    }


# ---------------------------------------------------------------------------
# GET /mobile/services  — public cacheable service list
# ---------------------------------------------------------------------------

@router.get("/services")
async def get_mobile_services_catalog(
    lang: str = "en",
    db: AsyncSession = Depends(get_db),
):
    """Lightweight public service list — safe to cache offline."""
    rows = (await db.execute(
        select(GovernmentService).where(GovernmentService.is_active == True).limit(50)
    )).scalars().all()

    return [
        {
            "id": s.id,
            "title": s.title_ta if (lang == "ta" and s.title_ta) else s.title_en,
            "title_en": s.title_en,
            "title_ta": s.title_ta,
            "category": s.category,
            "fee": s.service_fee,
            "sla_days": s.processing_time_days,
        }
        for s in rows
    ]


# ---------------------------------------------------------------------------
# GET /mobile/schemes  — public cacheable scheme list
# ---------------------------------------------------------------------------

@router.get("/schemes")
async def get_mobile_schemes_catalog(
    lang: str = "en",
    db: AsyncSession = Depends(get_db),
):
    """Lightweight public scheme list — safe to cache offline."""
    rows = (await db.execute(
        select(GovernmentScheme).where(GovernmentScheme.is_active == True).limit(50)
    )).scalars().all()

    return [
        {
            "id": s.id,
            "title": s.title_ta if (lang == "ta" and s.title_ta) else s.title_en,
            "title_en": s.title_en,
            "title_ta": s.title_ta,
            "category": s.category,
            "target_group": s.target_group,
            "classification": s.classification,
        }
        for s in rows
    ]


# ---------------------------------------------------------------------------
# GET /mobile/notifications  — authenticated notification feed
# ---------------------------------------------------------------------------

@router.get("/notifications")
async def get_mobile_notifications(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Returns recent notifications for the authenticated user."""
    user_id = current_user["id"]
    rows = (await db.execute(
        select(Notification)
        .where(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
    )).scalars().all()

    return [
        {
            "id": n.id,
            "title": n.title_en,
            "message": n.message_en,
            "notification_type": n.notification_type,
            "is_read": n.is_read,
            "related_entity_type": n.related_entity_type,
            "related_entity_id": n.related_entity_id,
            "created_at": n.created_at.isoformat() if n.created_at else None,
        }
        for n in rows
    ]


# ---------------------------------------------------------------------------
# GET/POST /mobile/notifications/preferences
# ---------------------------------------------------------------------------

@router.get("/notifications/preferences")
async def get_notification_preferences(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Returns current notification preferences for the authenticated user."""
    user_id = current_user["id"]
    rows = (await db.execute(
        select(NotificationPreference).where(NotificationPreference.user_id == user_id)
    )).scalars().all()

    return [
        {
            "channel": p.channel,
            "event_type": p.event_type,
            "is_enabled": p.is_enabled,
            "updated_at": p.updated_at.isoformat() if p.updated_at else None,
        }
        for p in rows
    ]


@router.post("/notifications/preferences")
async def upsert_notification_preferences(
    preferences: List[NotificationPreferenceItem],
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Upsert notification preferences for the authenticated user."""
    if len(preferences) > 50:
        raise HTTPException(status_code=400, detail="Maximum 50 preferences per request.")

    user_id = current_user["id"]
    now = datetime.utcnow()

    for pref in preferences:
        channel = pref.channel.upper()
        event_type = pref.event_type.upper()
        if channel not in ("IN_APP", "PUSH", "SMS", "EMAIL"):
            raise HTTPException(status_code=422, detail=f"Invalid channel: {channel}")

        existing = (await db.execute(
            select(NotificationPreference).where(
                NotificationPreference.user_id == user_id,
                NotificationPreference.channel == channel,
                NotificationPreference.event_type == event_type,
            )
        )).scalar_one_or_none()

        if existing:
            existing.is_enabled = pref.is_enabled
            existing.updated_at = now
        else:
            db.add(NotificationPreference(
                id=str(uuid.uuid4()),
                user_id=user_id,
                channel=channel,
                event_type=event_type,
                is_enabled=pref.is_enabled,
                created_at=now,
                updated_at=now,
            ))

    await db.commit()
    return {"status": "updated", "count": len(preferences)}


# ---------------------------------------------------------------------------
# POST /mobile/device/register  — authenticated push token registration
# ---------------------------------------------------------------------------

@router.post("/device/register")
async def register_mobile_device(
    req: DeviceRegistrationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Registers or refreshes an Expo push token for the authenticated user."""
    user_id = current_user["id"]
    now = datetime.utcnow()

    existing = (await db.execute(
        select(RegisteredMobileDevice).where(
            RegisteredMobileDevice.device_token == req.device_token
        )
    )).scalar_one_or_none()

    if existing:
        if existing.user_id != user_id:
            # Token reassigned to new authenticated user (device shared / re-login)
            existing.user_id = user_id
        existing.platform = req.platform.upper()
        existing.device_model = req.device_model
        existing.os_version = req.os_version
        existing.app_version = req.app_version or "1.0.0"
        existing.is_active = True
        existing.last_active_at = now
        await db.commit()
        return {"status": "UPDATED", "device_id": existing.id}

    device = RegisteredMobileDevice(
        id=str(uuid.uuid4()),
        user_id=user_id,
        device_token=req.device_token,
        platform=req.platform.upper(),
        device_model=req.device_model,
        os_version=req.os_version,
        app_version=req.app_version or "1.0.0",
        is_active=True,
        registered_at=now,
        last_active_at=now,
    )
    db.add(device)
    await db.commit()
    return {"status": "REGISTERED", "device_id": device.id}


# ---------------------------------------------------------------------------
# POST /mobile/device/unregister  — remove token on logout / uninstall
# ---------------------------------------------------------------------------

@router.post("/device/unregister")
async def unregister_mobile_device(
    req: DeviceUnregisterRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(_ALL_AUTHENTICATED)),
):
    """Deactivates a push token; called on logout or app uninstall."""
    user_id = current_user["id"]

    existing = (await db.execute(
        select(RegisteredMobileDevice).where(
            RegisteredMobileDevice.device_token == req.device_token,
            RegisteredMobileDevice.user_id == user_id,
        )
    )).scalar_one_or_none()

    if not existing:
        raise HTTPException(status_code=404, detail="Device token not found for this user.")

    existing.is_active = False
    existing.last_active_at = datetime.utcnow()
    await db.commit()
    return {"status": "UNREGISTERED", "device_id": existing.id}

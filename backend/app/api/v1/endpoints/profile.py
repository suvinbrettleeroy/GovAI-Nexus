"""
GovAI Nexus - Citizen Profile Management (Phase 3)
View and update CitizenProfile; never exposes hashed_password or other IAM secrets.
"""
import uuid
from datetime import datetime
from typing import Dict, Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.database.session import get_db
from backend.app.database.models import User, CitizenProfile, District
from backend.app.core.security import get_current_user

router = APIRouter(prefix="/profile", tags=["Citizen Profile"])


class ProfileUpdateRequest(BaseModel):
    full_name_en: Optional[str] = None
    full_name_ta: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    address_line: Optional[str] = None
    district_id: Optional[str] = None
    pincode: Optional[str] = None
    income_slab: Optional[str] = None
    community: Optional[str] = None
    preferred_language: Optional[str] = None


class ProfileResponse(BaseModel):
    user_id: str
    email: str
    phone_number: str
    user_type: str
    preferred_language: str
    full_name_en: Optional[str] = None
    full_name_ta: Optional[str] = None
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    address_line: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    pincode: Optional[str] = None
    income_slab: Optional[str] = None
    community: Optional[str] = None
    created_at: datetime


@router.get("", response_model=ProfileResponse)
async def get_profile(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    user = await db.get(User, current_user["id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    profile = (await db.execute(
        select(CitizenProfile).where(CitizenProfile.user_id == user.id)
    )).scalar_one_or_none()

    district_name = None
    if profile and profile.district_id:
        d = await db.get(District, profile.district_id)
        district_name = d.name_en if d else None

    return ProfileResponse(
        user_id=user.id,
        email=user.email,
        phone_number=user.phone_number,
        user_type=user.user_type,
        preferred_language=user.preferred_language,
        full_name_en=profile.full_name_en if profile else None,
        full_name_ta=profile.full_name_ta if profile else None,
        date_of_birth=profile.date_of_birth if profile else None,
        gender=profile.gender if profile else None,
        address_line=profile.address_line if profile else None,
        district_id=profile.district_id if profile else None,
        district_name=district_name,
        pincode=profile.pincode if profile else None,
        income_slab=profile.income_slab if profile else None,
        community=profile.community if profile else None,
        created_at=user.created_at,
    )


@router.patch("", response_model=ProfileResponse)
async def update_profile(
    payload: ProfileUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    user = await db.get(User, current_user["id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Update User-level fields
    if payload.preferred_language is not None:
        if payload.preferred_language not in ("en", "ta"):
            raise HTTPException(status_code=422, detail="preferred_language must be 'en' or 'ta'.")
        user.preferred_language = payload.preferred_language

    # Upsert CitizenProfile
    profile = (await db.execute(
        select(CitizenProfile).where(CitizenProfile.user_id == user.id)
    )).scalar_one_or_none()

    if profile is None:
        profile = CitizenProfile(
            id=str(uuid.uuid4()),
            user_id=user.id,
            full_name_en=payload.full_name_en or user.email,
            created_at=datetime.utcnow(),
        )
        db.add(profile)

    for field in ("full_name_en", "full_name_ta", "date_of_birth", "gender",
                  "address_line", "district_id", "pincode", "income_slab", "community"):
        val = getattr(payload, field, None)
        if val is not None:
            setattr(profile, field, val)

    district_name = None
    if profile.district_id:
        d = await db.get(District, profile.district_id)
        district_name = d.name_en if d else None

    return ProfileResponse(
        user_id=user.id,
        email=user.email,
        phone_number=user.phone_number,
        user_type=user.user_type,
        preferred_language=user.preferred_language,
        full_name_en=profile.full_name_en,
        full_name_ta=profile.full_name_ta,
        date_of_birth=profile.date_of_birth,
        gender=profile.gender,
        address_line=profile.address_line,
        district_id=profile.district_id,
        district_name=district_name,
        pincode=profile.pincode,
        income_slab=profile.income_slab,
        community=profile.community,
        created_at=user.created_at,
    )

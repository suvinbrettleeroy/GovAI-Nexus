"""
GovAI Nexus - Authentication & IAM Endpoints
Database-backed registration (citizens only), login with JWT + session,
logout with session revocation, and authenticated profile retrieval.
"""
import hashlib
import uuid
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.rate_limiter import get_client_ip, login_limiter, register_limiter
from backend.app.core.security import (
    ROLE_CITIZEN, ROLE_EMPLOYEE, ROLE_SUPER_ADMIN,
    async_hash_password,
    async_verify_password,
    create_access_token,
    get_current_user,
    hash_password,
    require_roles,
    verify_password,
)
from backend.app.database.models import (
    AuditLog,
    CitizenProfile,
    ConsentRecord,
    Department,
    District,
    EmployeeProfile,
    OfficerProfile,
    User,
    UserSession,
)
from backend.app.dependencies import get_db
from backend.app.schemas.gov_schemas import (
    TokenResponse,
    UserLoginRequest,
    UserProfileResponse,
    UserRegisterRequest,
)
from typing import Dict, Any

router = APIRouter(prefix="/auth", tags=["Authentication & Identity"])


# ---------------------------------------------------------------------------
# Registration — citizens only; employees/officers must be provisioned
# ---------------------------------------------------------------------------

@router.post("/register", response_model=TokenResponse, status_code=201)
async def register_citizen(
    payload: UserRegisterRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Registers a new citizen account.
    - Validates DPDP Act 2023 consent.
    - Enforces email and phone uniqueness.
    - Stores bcrypt-hashed password only.
    - Creates CitizenProfile and ConsentRecord.
    - Returns signed JWT access token.
    """
    client_ip = get_client_ip(request)

    # Rate limiting: 3 registrations per IP per hour
    register_limiter.check_and_record(f"ip:{client_ip}")

    if not payload.consent_accepted:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="DPDP Act 2023 consent is mandatory for registration.",
        )

    # Duplicate email check
    result = await db.execute(select(User).where(User.email == payload.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # Duplicate phone check
    result = await db.execute(
        select(User).where(User.phone_number == payload.phone_number)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this phone number already exists.",
        )

    user_id = str(uuid.uuid4())
    session_id = str(uuid.uuid4())

    # Create User
    user = User(
        id=user_id,
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=await async_hash_password(payload.password),
        user_type="citizen",
        is_active=True,
        is_verified=False,
        preferred_language=payload.preferred_language,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(user)

    # Create CitizenProfile
    profile = CitizenProfile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        full_name_en=payload.full_name,
        created_at=datetime.utcnow(),
    )
    db.add(profile)

    # Record DPDP consent
    consent = ConsentRecord(
        id=str(uuid.uuid4()),
        user_id=user_id,
        purpose="service_registration",
        consented=True,
        consent_version="DPDP-2023-v1",
        timestamp=datetime.utcnow(),
    )
    db.add(consent)

    # Audit entry
    audit = AuditLog(
        id=str(uuid.uuid4()),
        user_id=user_id,
        user_email=payload.email,
        action="REGISTER",
        resource="User",
        resource_id=user_id,
        ip_address=client_ip,
        status_code=201,
        timestamp=datetime.utcnow(),
    )
    db.add(audit)

    await db.flush()

    token = create_access_token(
        {"sub": user_id, "role": ROLE_CITIZEN, "jti": session_id}
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user_id,
        email=payload.email,
        full_name=payload.full_name,
        user_type="citizen",
        roles=[ROLE_CITIZEN],
        preferred_language=payload.preferred_language,
    )


# ---------------------------------------------------------------------------
# Login
# ---------------------------------------------------------------------------

@router.post("/login", response_model=TokenResponse)
async def login(
    payload: UserLoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Authenticates any user type (citizen, employee, officer, admin, analytics).
    - Enforces per-IP and per-email rate limiting (5 attempts / 15 min).
    - Validates bcrypt password hash.
    - Rejects inactive accounts.
    - Creates a database-backed UserSession.
    - Returns signed JWT containing sub + role + jti (session id).
    """
    identifier = payload.username_or_email.strip().lower()
    client_ip = get_client_ip(request)

    # Rate limiting: per IP and per identifier (email/phone), with Retry-After header
    login_limiter.check_and_record(f"ip:{client_ip}")
    login_limiter.check_and_record(f"id:{identifier}")

    # Lookup by email or phone
    result = await db.execute(
        select(User).where(
            or_(User.email == identifier, User.phone_number == identifier)
        )
    )
    user = result.scalar_one_or_none()

    # Unified invalid-credentials message prevents user enumeration
    if user is None or not await async_verify_password(payload.password, user.hashed_password):
        audit = AuditLog(
            id=str(uuid.uuid4()),
            user_email=identifier,
            action="LOGIN_FAILED",
            resource="User",
            ip_address=client_ip,
            status_code=401,
            timestamp=datetime.utcnow(),
        )
        db.add(audit)
        await db.flush()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact support.",
        )

    # Create session — store hashed refresh token
    session_id = str(uuid.uuid4())
    refresh_token_plain = str(uuid.uuid4())
    refresh_token_hash = hashlib.sha256(refresh_token_plain.encode()).hexdigest()

    session = UserSession(
        id=session_id,
        user_id=user.id,
        refresh_token=refresh_token_hash,
        ip_address=client_ip,
        user_agent=request.headers.get("user-agent"),
        expires_at=datetime.utcnow() + timedelta(days=7),
        created_at=datetime.utcnow(),
    )
    db.add(session)

    # Audit login
    audit = AuditLog(
        id=str(uuid.uuid4()),
        user_id=user.id,
        user_email=user.email,
        action="LOGIN",
        resource="UserSession",
        resource_id=session_id,
        ip_address=client_ip,
        status_code=200,
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.flush()

    # Resolve display name and posting from the matching profile. Without this
    # staff portals would render the raw email address as the user's name.
    full_name = user.email
    designation = None
    department_name = None
    district_name = None

    if user.user_type == "citizen":
        profile = (await db.execute(
            select(CitizenProfile).where(CitizenProfile.user_id == user.id)
        )).scalar_one_or_none()
        if profile:
            full_name = profile.full_name_en
            if profile.district_id:
                district_name = (await db.execute(
                    select(District.name_en).where(District.id == profile.district_id)
                )).scalar_one_or_none()
    else:
        model = OfficerProfile if user.user_type in ("officer", "hod") else EmployeeProfile
        profile = (await db.execute(
            select(model).where(model.user_id == user.id)
        )).scalar_one_or_none()
        if profile:
            full_name = profile.full_name_en or user.email
            designation = profile.designation
            if profile.department_id:
                department_name = (await db.execute(
                    select(Department.name_en).where(Department.id == profile.department_id)
                )).scalar_one_or_none()

    role = user.user_type.upper()
    token = create_access_token(
        {"sub": user.id, "role": role, "jti": session_id}
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=full_name,
        user_type=user.user_type,
        roles=[role],
        preferred_language=user.preferred_language,
        designation=designation,
        department=department_name,
        district=district_name,
    )


# ---------------------------------------------------------------------------
# Profile
# ---------------------------------------------------------------------------

@router.get("/me", response_model=UserProfileResponse)
async def get_my_profile(
    current_user: Dict[str, Any] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Returns the authenticated user's profile from the database."""
    result = await db.execute(
        select(User).where(User.id == current_user["id"])
    )
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User record not found.")

    full_name = user.email
    district = None
    if user.user_type == "citizen":
        result = await db.execute(
            select(CitizenProfile).where(CitizenProfile.user_id == user.id)
        )
        profile = result.scalar_one_or_none()
        if profile:
            full_name = profile.full_name_en
            district = None  # district_id FK; resolve separately if needed

    return UserProfileResponse(
        id=user.id,
        email=user.email,
        phone_number=user.phone_number,
        user_type=user.user_type,
        full_name=full_name,
        district=district,
        preferred_language=user.preferred_language,
        is_active=user.is_active,
        created_at=user.created_at,
    )


# ---------------------------------------------------------------------------
# Logout — revoke session
# ---------------------------------------------------------------------------

@router.post("/logout")
async def logout(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Deletes the active database session, effectively revoking the token."""
    from jose import jwt as _jwt

    client_ip = get_client_ip(request)
    token = request.headers.get("authorization", "").removeprefix("Bearer ").strip()
    if token:
        try:
            from backend.app.core.config import settings as _settings
            payload = _jwt.decode(
                token, _settings.SECRET_KEY, algorithms=[_settings.ALGORITHM]
            )
            session_id = payload.get("jti")
            if session_id:
                result = await db.execute(
                    select(UserSession).where(UserSession.id == session_id)
                )
                session = result.scalar_one_or_none()
                if session:
                    await db.delete(session)

                audit = AuditLog(
                    id=str(uuid.uuid4()),
                    user_id=current_user["id"],
                    user_email=current_user["email"],
                    action="LOGOUT",
                    resource="UserSession",
                    resource_id=session_id,
                    ip_address=client_ip,
                    status_code=200,
                    timestamp=datetime.utcnow(),
                )
                db.add(audit)
                await db.flush()
        except Exception:
            pass  # Token already invalid; session cleanup best-effort

    return {"message": "Session terminated successfully.", "user_id": current_user["id"]}


# ---------------------------------------------------------------------------
# Employee Provisioning (SUPER_ADMIN only)
# ---------------------------------------------------------------------------

from pydantic import BaseModel as _BaseModel, EmailStr as _EmailStr

class EmployeeProvisionRequest(_BaseModel):
    email: _EmailStr
    phone_number: str
    password: str
    full_name: str
    employee_code: str
    department_id: str
    designation: str
    office_location: str = ""
    preferred_language: str = "en"


@router.post("/provision-employee", status_code=201)
async def provision_employee(
    payload: EmployeeProvisionRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles([ROLE_SUPER_ADMIN])),
):
    """
    Provisions a new employee account. SUPER_ADMIN only.
    Creates a User(user_type='employee') and EmployeeProfile.
    Returns the employee user_id.
    """
    # Check uniqueness
    existing = (await db.execute(
        select(User).where(
            (User.email == payload.email) | (User.phone_number == payload.phone_number)
        )
    )).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Email or phone already registered.")

    existing_code = (await db.execute(
        select(EmployeeProfile).where(EmployeeProfile.employee_code == payload.employee_code)
    )).scalar_one_or_none()
    if existing_code:
        raise HTTPException(status_code=409, detail="Employee code already in use.")

    user_id = str(uuid.uuid4())
    user = User(
        id=user_id,
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=await async_hash_password(payload.password),
        user_type="employee",
        is_active=True,
        is_verified=True,
        preferred_language=payload.preferred_language,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(user)

    emp_profile = EmployeeProfile(
        id=str(uuid.uuid4()),
        user_id=user_id,
        employee_code=payload.employee_code,
        department_id=payload.department_id,
        designation=payload.designation,
        office_location=payload.office_location,
        created_at=datetime.utcnow(),
    )
    db.add(emp_profile)

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=current_user["id"],
        user_email=current_user["email"],
        action="PROVISION_EMPLOYEE",
        resource="User",
        resource_id=user_id,
        ip_address=get_client_ip(request),
        status_code=201,
        timestamp=datetime.utcnow(),
    ))

    return {
        "user_id": user_id,
        "email": payload.email,
        "employee_code": payload.employee_code,
        "department_id": payload.department_id,
        "message": "Employee account provisioned successfully.",
    }

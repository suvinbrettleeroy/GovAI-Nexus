"""
GovAI Nexus - Super Admin Portal Endpoints (Phase 6)
Platform-wide administration: dashboard KPIs, user management,
department/service/scheme CRUD, audit log viewer, system health.
All endpoints are restricted to SUPER_ADMIN role.
Secrets are never exposed; audit is always written.
"""
import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, EmailStr
from sqlalchemy import func, select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    User, CitizenProfile, EmployeeProfile, OfficerProfile,
    Department, GovernmentService, GovernmentScheme,
    ServiceApplication, Complaint, AuditLog,
    AIProviderConfig, Notification,
    DocumentMaster, LicenceMaster, GovernmentOffice,
)
from backend.app.core.security import (
    require_roles, hash_password,
    ROLE_SUPER_ADMIN,
)
from backend.app.core.rate_limiter import get_client_ip

router = APIRouter(prefix="/super-admin", tags=["Super Admin"])

SA = [ROLE_SUPER_ADMIN]


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _audit(db: AsyncSession, user_id: str, email: str, action: str,
           resource: str, resource_id: str = "", ip: str = ""):
    db.add(AuditLog(
        id=str(uuid.uuid4()),
        user_id=user_id,
        user_email=email,
        action=action,
        resource=resource,
        resource_id=resource_id or "",
        ip_address=ip,
        status_code=200,
        timestamp=datetime.utcnow(),
    ))


# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class AdminDashboardKPIs(BaseModel):
    total_users: int
    active_users: int
    inactive_users: int
    citizens: int
    employees: int
    officers: int
    super_admins: int
    departments: int
    government_services: int
    government_schemes: int
    total_applications: int
    total_grievances: int
    pending_applications: int
    open_grievances: int
    audit_events_last_24h: int


class UserSummary(BaseModel):
    id: str
    email: str
    phone_number: str
    user_type: str
    is_active: bool
    is_verified: bool
    created_at: datetime


class UserUpdateRequest(BaseModel):
    is_active: Optional[bool] = None
    is_verified: Optional[bool] = None


class DeptCreateRequest(BaseModel):
    name_en: str
    name_ta: str
    code: str
    description: Optional[str] = None
    hod_name: Optional[str] = None
    contact_email: Optional[str] = None


class DeptUpdateRequest(BaseModel):
    name_en: Optional[str] = None
    name_ta: Optional[str] = None
    hod_name: Optional[str] = None
    contact_email: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


class ServiceCreateRequest(BaseModel):
    department_id: str
    title_en: str
    title_ta: str
    category: str
    description_en: str
    description_ta: str
    processing_time_days: int = 7
    service_fee: float = 0.0
    eligibility_summary: Optional[str] = None
    application_procedure: Optional[str] = None
    application_url: Optional[str] = None
    source_authority: Optional[str] = None


class ServiceUpdateRequest(BaseModel):
    title_en: Optional[str] = None
    title_ta: Optional[str] = None
    is_active: Optional[bool] = None
    processing_time_days: Optional[int] = None
    service_fee: Optional[float] = None
    verification_status: Optional[str] = None
    source_authority: Optional[str] = None
    last_verified_date: Optional[str] = None


class SchemeCreateRequest(BaseModel):
    department_id: str
    title_en: str
    title_ta: str
    category: str
    benefit_summary_en: str
    benefit_summary_ta: str
    classification: str = "STATE"
    source_authority: str = ""
    application_url: Optional[str] = None


class SchemeUpdateRequest(BaseModel):
    title_en: Optional[str] = None
    is_active: Optional[bool] = None
    verification_status: Optional[str] = None
    source_authority: Optional[str] = None
    last_verified_date: Optional[str] = None


class AuditLogEntry(BaseModel):
    id: str
    user_email: Optional[str]
    action: str
    resource: str
    resource_id: Optional[str]
    ip_address: Optional[str]
    status_code: int
    timestamp: datetime


class ProvisionAdminRequest(BaseModel):
    email: EmailStr
    phone_number: str
    password: str
    full_name: str
    preferred_language: str = "en"


# ---------------------------------------------------------------------------
# 1. Dashboard KPIs
# ---------------------------------------------------------------------------

@router.get("/dashboard", response_model=AdminDashboardKPIs)
async def admin_dashboard_kpis(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Live platform-wide KPIs for the Super Admin dashboard."""

    async def _count(model, *filters):
        s = select(func.count()).select_from(model)
        for f in filters:
            s = s.where(f)
        return (await db.execute(s)).scalar_one()

    total_users = await _count(User)
    active_users = await _count(User, User.is_active == True)
    inactive_users = total_users - active_users
    citizens = await _count(User, User.user_type == "citizen")
    employees = await _count(User, User.user_type == "employee")
    officers = await _count(User, User.user_type == "officer")
    hods = await _count(User, User.user_type == "hod")
    super_admins = await _count(User, User.user_type == "super_admin")
    departments = await _count(Department, Department.is_active == True)
    services = await _count(GovernmentService, GovernmentService.is_active == True)
    schemes = await _count(GovernmentScheme)
    total_apps = await _count(ServiceApplication)
    pending_apps = await _count(ServiceApplication, ServiceApplication.current_status.in_(["SUBMITTED", "UNDER_REVIEW"]))
    total_grievances = await _count(Complaint)
    open_grievances = await _count(Complaint, Complaint.status.in_(["SUBMITTED", "ASSIGNED", "IN_PROGRESS"]))
    cutoff = datetime.utcnow() - timedelta(hours=24)
    audit_24h = await _count(AuditLog, AuditLog.timestamp >= cutoff)

    return AdminDashboardKPIs(
        total_users=total_users,
        active_users=active_users,
        inactive_users=inactive_users,
        citizens=citizens,
        employees=employees,
        officers=officers + hods,
        super_admins=super_admins,
        departments=departments,
        government_services=services,
        government_schemes=schemes,
        total_applications=total_apps,
        total_grievances=total_grievances,
        pending_applications=pending_apps,
        open_grievances=open_grievances,
        audit_events_last_24h=audit_24h,
    )


# ---------------------------------------------------------------------------
# 2. User Management
# ---------------------------------------------------------------------------

@router.get("/users", response_model=List[UserSummary])
async def list_users(
    search: Optional[str] = Query(None),
    user_type: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Paginated, searchable user directory. Never returns password hashes."""
    stmt = select(User).order_by(User.created_at.desc()).limit(limit).offset(offset)
    if search:
        stmt = stmt.where(or_(
            User.email.ilike(f"%{search}%"),
            User.phone_number.ilike(f"%{search}%"),
        ))
    if user_type:
        stmt = stmt.where(User.user_type == user_type.lower())
    if is_active is not None:
        stmt = stmt.where(User.is_active == is_active)
    users = (await db.execute(stmt)).scalars().all()
    return [
        UserSummary(
            id=u.id,
            email=u.email,
            phone_number=u.phone_number,
            user_type=u.user_type,
            is_active=u.is_active,
            is_verified=u.is_verified,
            created_at=u.created_at,
        )
        for u in users
    ]


@router.get("/users/{user_id}", response_model=UserSummary)
async def get_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return UserSummary(
        id=user.id,
        email=user.email,
        phone_number=user.phone_number,
        user_type=user.user_type,
        is_active=user.is_active,
        is_verified=user.is_verified,
        created_at=user.created_at,
    )


@router.patch("/users/{user_id}")
async def update_user_status(
    user_id: str,
    payload: UserUpdateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Activate / deactivate or verify a user. Cannot deactivate last super_admin."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Prevent removing the last active super_admin
    if payload.is_active is False and user.user_type == "super_admin":
        active_admins = (await db.execute(
            select(func.count()).select_from(User).where(
                User.user_type == "super_admin", User.is_active == True
            )
        )).scalar_one()
        if active_admins <= 1:
            raise HTTPException(
                status_code=409,
                detail="Cannot deactivate the last active Super Admin account."
            )

    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.is_verified is not None:
        user.is_verified = payload.is_verified
    user.updated_at = datetime.utcnow()

    _audit(db, current_user["id"], current_user.get("email", ""),
           "UPDATE_USER_STATUS", "User", user_id, get_client_ip(request))

    return {"user_id": user_id, "is_active": user.is_active, "is_verified": user.is_verified,
            "message": "User status updated."}


@router.post("/users/provision-admin", status_code=201)
async def provision_super_admin(
    payload: ProvisionAdminRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Provision a new Super Admin account. Only existing super admins may do this."""
    existing = (await db.execute(
        select(User).where(
            or_(User.email == payload.email, User.phone_number == payload.phone_number)
        )
    )).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Email or phone already registered.")

    user_id = str(uuid.uuid4())
    user = User(
        id=user_id,
        email=payload.email,
        phone_number=payload.phone_number,
        hashed_password=hash_password(payload.password),
        user_type="super_admin",
        is_active=True,
        is_verified=True,
        preferred_language=payload.preferred_language,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(user)
    _audit(db, current_user["id"], current_user.get("email", ""),
           "PROVISION_SUPER_ADMIN", "User", user_id, get_client_ip(request))
    return {"user_id": user_id, "email": payload.email, "user_type": "super_admin",
            "message": "Super Admin account provisioned successfully."}


# ---------------------------------------------------------------------------
# 3. Department Management
# ---------------------------------------------------------------------------

@router.get("/departments")
async def list_departments_admin(
    search: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    stmt = select(Department).order_by(Department.name_en)
    if search:
        stmt = stmt.where(Department.name_en.ilike(f"%{search}%"))
    if is_active is not None:
        stmt = stmt.where(Department.is_active == is_active)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        {"id": d.id, "name_en": d.name_en, "name_ta": d.name_ta,
         "code": d.code, "hod_name": d.hod_name, "is_active": d.is_active}
        for d in rows
    ]


@router.post("/departments", status_code=201)
async def create_department(
    payload: DeptCreateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    existing = (await db.execute(
        select(Department).where(
            or_(Department.name_en == payload.name_en, Department.code == payload.code)
        )
    )).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Department name or code already exists.")

    dept_id = str(uuid.uuid4())
    dept = Department(
        id=dept_id,
        name_en=payload.name_en,
        name_ta=payload.name_ta,
        code=payload.code,
        description=payload.description,
        hod_name=payload.hod_name,
        contact_email=payload.contact_email,
        is_active=True,
    )
    db.add(dept)
    _audit(db, current_user["id"], current_user.get("email", ""),
           "CREATE_DEPARTMENT", "Department", dept_id, get_client_ip(request))
    return {"id": dept_id, "name_en": payload.name_en, "code": payload.code,
            "message": "Department created successfully."}


@router.patch("/departments/{dept_id}")
async def update_department(
    dept_id: str,
    payload: DeptUpdateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    dept = await db.get(Department, dept_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")
    if payload.name_en is not None:
        dept.name_en = payload.name_en
    if payload.name_ta is not None:
        dept.name_ta = payload.name_ta
    if payload.hod_name is not None:
        dept.hod_name = payload.hod_name
    if payload.contact_email is not None:
        dept.contact_email = payload.contact_email
    if payload.description is not None:
        dept.description = payload.description
    if payload.is_active is not None:
        dept.is_active = payload.is_active
    _audit(db, current_user["id"], current_user.get("email", ""),
           "UPDATE_DEPARTMENT", "Department", dept_id, get_client_ip(request))
    return {"id": dept_id, "message": "Department updated."}


# ---------------------------------------------------------------------------
# 4. Service Management
# ---------------------------------------------------------------------------

@router.post("/services", status_code=201)
async def create_service(
    payload: ServiceCreateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    dept = await db.get(Department, payload.department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")

    svc_id = str(uuid.uuid4())
    svc = GovernmentService(
        id=svc_id,
        department_id=payload.department_id,
        title_en=payload.title_en,
        title_ta=payload.title_ta,
        category=payload.category,
        description_en=payload.description_en,
        description_ta=payload.description_ta,
        processing_time_days=payload.processing_time_days,
        service_fee=payload.service_fee,
        eligibility_summary=payload.eligibility_summary,
        application_procedure=payload.application_procedure,
        application_url=payload.application_url,
        source_authority=payload.source_authority,
        verification_status="UNVERIFIED",
        is_active=True,
    )
    db.add(svc)
    _audit(db, current_user["id"], current_user.get("email", ""),
           "CREATE_SERVICE", "GovernmentService", svc_id, get_client_ip(request))
    return {"id": svc_id, "title_en": payload.title_en, "message": "Service created."}


@router.patch("/services/{service_id}")
async def update_service(
    service_id: str,
    payload: ServiceUpdateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    svc = await db.get(GovernmentService, service_id)
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found.")
    if payload.title_en is not None:
        svc.title_en = payload.title_en
    if payload.title_ta is not None:
        svc.title_ta = payload.title_ta
    if payload.is_active is not None:
        svc.is_active = payload.is_active
    if payload.processing_time_days is not None:
        svc.processing_time_days = payload.processing_time_days
    if payload.service_fee is not None:
        svc.service_fee = payload.service_fee
    if payload.verification_status is not None:
        svc.verification_status = payload.verification_status
    if payload.source_authority is not None:
        svc.source_authority = payload.source_authority
    if payload.last_verified_date is not None:
        svc.last_verified_date = payload.last_verified_date
    _audit(db, current_user["id"], current_user.get("email", ""),
           "UPDATE_SERVICE", "GovernmentService", service_id, get_client_ip(request))
    return {"id": service_id, "message": "Service updated."}


# ---------------------------------------------------------------------------
# 5. Scheme Management
# ---------------------------------------------------------------------------

@router.post("/schemes", status_code=201)
async def create_scheme(
    payload: SchemeCreateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    dept = await db.get(Department, payload.department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")

    sch_id = str(uuid.uuid4())
    sch = GovernmentScheme(
        id=sch_id,
        department_id=payload.department_id,
        title_en=payload.title_en,
        title_ta=payload.title_ta,
        category=payload.category,
        benefit_summary_en=payload.benefit_summary_en,
        benefit_summary_ta=payload.benefit_summary_ta,
        classification=payload.classification,
        source_authority=payload.source_authority,
        application_url=payload.application_url,
        verification_status="UNVERIFIED",
        is_active=True,
    )
    db.add(sch)
    _audit(db, current_user["id"], current_user.get("email", ""),
           "CREATE_SCHEME", "GovernmentScheme", sch_id, get_client_ip(request))
    return {"id": sch_id, "title_en": payload.title_en, "message": "Scheme created."}


@router.patch("/schemes/{scheme_id}")
async def update_scheme(
    scheme_id: str,
    payload: SchemeUpdateRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    sch = await db.get(GovernmentScheme, scheme_id)
    if not sch:
        raise HTTPException(status_code=404, detail="Scheme not found.")
    if payload.title_en is not None:
        sch.title_en = payload.title_en
    if payload.is_active is not None:
        sch.is_active = payload.is_active
    if payload.verification_status is not None:
        sch.verification_status = payload.verification_status
    if payload.source_authority is not None:
        sch.source_authority = payload.source_authority
    if payload.last_verified_date is not None:
        sch.last_verified_date = payload.last_verified_date
    _audit(db, current_user["id"], current_user.get("email", ""),
           "UPDATE_SCHEME", "GovernmentScheme", scheme_id, get_client_ip(request))
    return {"id": scheme_id, "message": "Scheme updated."}


# ---------------------------------------------------------------------------
# 6. Audit Log Viewer (read-only)
# ---------------------------------------------------------------------------

@router.get("/audit-logs", response_model=List[AuditLogEntry])
async def list_audit_logs(
    actor_email: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    resource: Optional[str] = Query(None),
    since_hours: int = Query(72, ge=1, le=8760),
    limit: int = Query(100, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Read-only audit log view. Records are never editable via this API."""
    cutoff = datetime.utcnow() - timedelta(hours=since_hours)
    stmt = (
        select(AuditLog)
        .where(AuditLog.timestamp >= cutoff)
        .order_by(AuditLog.timestamp.desc())
        .limit(limit)
        .offset(offset)
    )
    if actor_email:
        stmt = stmt.where(AuditLog.user_email.ilike(f"%{actor_email}%"))
    if action:
        stmt = stmt.where(AuditLog.action.ilike(f"%{action}%"))
    if resource:
        stmt = stmt.where(AuditLog.resource.ilike(f"%{resource}%"))
    rows = (await db.execute(stmt)).scalars().all()
    return [
        AuditLogEntry(
            id=r.id, user_email=r.user_email, action=r.action,
            resource=r.resource, resource_id=r.resource_id,
            ip_address=r.ip_address, status_code=r.status_code,
            timestamp=r.timestamp,
        )
        for r in rows
    ]


# ---------------------------------------------------------------------------
# 7. System Health
# ---------------------------------------------------------------------------

@router.get("/system/health")
async def system_health(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """Real database connectivity check and basic system info. No fake metrics."""
    try:
        await db.execute(select(func.count()).select_from(User))
        db_ok = True
    except Exception:
        db_ok = False

    # Count active AI provider configs
    ai_configs = (await db.execute(
        select(func.count()).select_from(AIProviderConfig).where(AIProviderConfig.is_active == True)
    )).scalar_one()

    return {
        "database": "CONNECTED" if db_ok else "UNREACHABLE",
        "active_ai_provider_configs": ai_configs,
        "timestamp": datetime.utcnow().isoformat(),
        "note": "System health reflects local SQLite state only. Production deployment would add external service checks.",
    }


# ---------------------------------------------------------------------------
# 8. AI Provider Config (read-only view, secrets masked)
# ---------------------------------------------------------------------------

@router.get("/ai-configs")
async def list_ai_configs(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(SA)),
):
    """List AI provider configs with API keys masked."""
    rows = (await db.execute(select(AIProviderConfig))).scalars().all()
    return [
        {
            "id": r.id,
            "provider_name": r.provider_name,
            "model_name": r.model_name,
            "api_endpoint": r.api_endpoint,
            "is_active": r.is_active,
            "is_default": r.is_default,
            "max_tokens": r.max_tokens,
            "temperature": r.temperature,
            "api_key": "****MASKED****",  # never expose
        }
        for r in rows
    ]

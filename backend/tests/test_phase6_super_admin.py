"""
GovAI Nexus - Phase 6 Super Admin Portal Tests
Covers: RBAC, dashboard KPIs, user management, privilege escalation prevention,
last-super-admin protection, department CRUD, service/scheme CRUD,
audit log access control, system health, AI config secret masking,
IDOR, and Phase 1–5 regression.
"""
import random
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select
import uuid
from datetime import datetime

from backend.app.main import app
from backend.app.database.session import AsyncSessionLocal
from backend.app.database.models import (
    User, Department, GovernmentService, GovernmentScheme, AuditLog,
)
from backend.app.core.rate_limiter import login_limiter, register_limiter


# ==============================================================================
# Helpers
# ==============================================================================

def _rand_phone():
    return f"9{random.randint(100000000, 999999999)}"


async def _ensure_superadmin() -> str:
    email = "superadmin_p6@govai.tn.gov.in"
    password = "SuperAdmin@2024!"
    async with AsyncSessionLocal() as db:
        existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if not existing:
            from backend.app.core.security import hash_password
            user = User(
                id=str(uuid.uuid4()),
                email=email,
                phone_number=_rand_phone(),
                hashed_password=hash_password(password),
                user_type="super_admin",
                is_active=True,
                is_verified=True,
                preferred_language="en",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            db.add(user)
            await db.commit()
    return email


async def login_superadmin(client: AsyncClient) -> str:
    email = await _ensure_superadmin()
    r = await client.post("/api/v1/auth/login", json={
        "username_or_email": email, "password": "SuperAdmin@2024!"
    })
    if r.status_code != 200:
        pytest.skip(f"Super admin login failed: {r.text}")
    return r.json()["access_token"]


async def register_citizen(client: AsyncClient) -> str:
    uid = uuid.uuid4().hex[:8]
    r = await client.post("/api/v1/auth/register", json={
        "email": f"cit_p6_{uid}@test.com",
        "phone_number": _rand_phone(),
        "password": "Test@1234",
        "full_name": f"Citizen {uid}",
        "preferred_language": "en",
        "consent_accepted": True,
    })
    assert r.status_code == 201, r.text
    return r.json()["access_token"]


async def _get_first_dept_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(Department))).scalars().first()
        return row.id if row else None


async def _get_first_service_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(GovernmentService))).scalars().first()
        return row.id if row else None


async def _get_first_scheme_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(GovernmentScheme))).scalars().first()
        return row.id if row else None


# ==============================================================================
# Fixtures
# ==============================================================================

@pytest.fixture(autouse=True)
def clear_rate_limiters():
    login_limiter._store.clear()
    register_limiter._store.clear()
    yield
    login_limiter._store.clear()
    register_limiter._store.clear()


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


# ==============================================================================
# Section 1 — Authentication & RBAC
# ==============================================================================

@pytest.mark.asyncio
async def test_section1_dashboard_requires_auth(client):
    """Unauthenticated GET /super-admin/dashboard returns 401/403."""
    r = await client.get("/api/v1/super-admin/dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_access_dashboard(client):
    """Citizen JWT cannot access super-admin dashboard."""
    token = await register_citizen(client)
    r = await client.get("/api/v1/super-admin/dashboard",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_list_users(client):
    """Citizen cannot list platform users."""
    token = await register_citizen(client)
    r = await client.get("/api/v1/super-admin/users",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_create_department(client):
    """Citizen cannot create a department."""
    token = await register_citizen(client)
    r = await client.post(
        "/api/v1/super-admin/departments",
        json={"name_en": "Fake Dept", "name_ta": "போலி துறை", "code": "FAKE"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 2 — Super Admin Dashboard KPIs
# ==============================================================================

@pytest.mark.asyncio
async def test_section2_dashboard_returns_kpis(client):
    """Authenticated super admin gets platform KPI payload."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/dashboard",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200, r.text
    data = r.json()
    for field in ("total_users", "active_users", "departments", "government_services",
                  "government_schemes", "total_applications", "total_grievances",
                  "pending_applications", "open_grievances", "audit_events_last_24h"):
        assert field in data, f"Missing: {field}"


@pytest.mark.asyncio
async def test_section2_kpis_are_non_negative(client):
    """All KPI values are >= 0."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/dashboard",
                         headers={"Authorization": f"Bearer {admin_token}"})
    data = r.json()
    for k, v in data.items():
        assert isinstance(v, int), f"{k} should be int"
        assert v >= 0, f"{k} = {v} is negative"


@pytest.mark.asyncio
async def test_section2_active_inactive_sum_to_total(client):
    """active_users + inactive_users == total_users."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/dashboard",
                         headers={"Authorization": f"Bearer {admin_token}"})
    data = r.json()
    assert data["active_users"] + data["inactive_users"] == data["total_users"]


# ==============================================================================
# Section 3 — User Management
# ==============================================================================

@pytest.mark.asyncio
async def test_section3_list_users_returns_array(client):
    """Super admin can list platform users."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/users",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section3_user_response_no_password_hash(client):
    """User response never includes hashed_password or password fields."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/users",
                         headers={"Authorization": f"Bearer {admin_token}"})
    for user in r.json():
        assert "hashed_password" not in user
        assert "password" not in user


@pytest.mark.asyncio
async def test_section3_user_search_by_email(client):
    """Search by email substring filters results."""
    admin_token = await login_superadmin(client)
    # Register a unique citizen to search for
    uid = uuid.uuid4().hex[:8]
    email = f"searchable_{uid}@test.com"
    await client.post("/api/v1/auth/register", json={
        "email": email, "phone_number": _rand_phone(),
        "password": "Test@1234", "full_name": "Searchable User",
        "preferred_language": "en", "consent_accepted": True,
    })
    r = await client.get(f"/api/v1/super-admin/users?search={uid}",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert any(uid in u["email"] for u in r.json())


@pytest.mark.asyncio
async def test_section3_get_user_by_id(client):
    """Super admin can fetch a single user by ID."""
    admin_token = await login_superadmin(client)
    users = (await client.get("/api/v1/super-admin/users",
                              headers={"Authorization": f"Bearer {admin_token}"})).json()
    if not users:
        pytest.skip("No users in DB")
    user_id = users[0]["id"]
    r = await client.get(f"/api/v1/super-admin/users/{user_id}",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert r.json()["id"] == user_id


@pytest.mark.asyncio
async def test_section3_get_nonexistent_user_returns_404(client):
    admin_token = await login_superadmin(client)
    r = await client.get(f"/api/v1/super-admin/users/{uuid.uuid4()}",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_section3_deactivate_user(client):
    """Super admin can deactivate a citizen account."""
    admin_token = await login_superadmin(client)
    cit_token = await register_citizen(client)
    # Find citizen in user list
    users = (await client.get("/api/v1/super-admin/users?user_type=citizen&limit=5",
                              headers={"Authorization": f"Bearer {admin_token}"})).json()
    if not users:
        pytest.skip("No citizen in DB")
    user_id = users[-1]["id"]
    r = await client.patch(f"/api/v1/super-admin/users/{user_id}",
                           json={"is_active": False},
                           headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert r.json()["is_active"] is False


# ==============================================================================
# Section 4 — Privilege Escalation & Last-SA Protection
# ==============================================================================

@pytest.mark.asyncio
async def test_section4_cannot_deactivate_last_super_admin(client):
    """Cannot deactivate when doing so would leave zero active super_admins.

    Strategy: provision a fresh SA, deactivate all others, then verify the
    last one cannot be deactivated.  Clean up by re-activating the deactivated
    ones afterwards so we don't corrupt the shared test DB.
    """
    admin_token = await login_superadmin(client)

    # Provision an isolated SA for this test so we can reason about state
    uid = uuid.uuid4().hex[:8]
    iso_email = f"iso_sa_{uid}@govai.tn.gov.in"
    r_prov = await client.post(
        "/api/v1/super-admin/users/provision-admin",
        json={
            "email": iso_email,
            "phone_number": _rand_phone(),
            "password": "SA_Pass@2024",
            "full_name": f"Isolated SA {uid}",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r_prov.status_code == 201, r_prov.text
    iso_id = r_prov.json()["user_id"]

    # Login as the new isolated SA — it's the only "lone" candidate we control
    iso_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": iso_email, "password": "SA_Pass@2024"
    })
    iso_token = iso_r.json()["access_token"]

    # Deactivate all OTHER active super_admins so iso_sa is the last active one
    async with AsyncSessionLocal() as db:
        all_admins = (await db.execute(
            select(User).where(User.user_type == "super_admin", User.is_active == True, User.id != iso_id)
        )).scalars().all()
        deactivated_ids = [u.id for u in all_admins]
        for u in all_admins:
            u.is_active = False
        await db.commit()

    try:
        # Now iso_sa is the last active super_admin — deactivating it must return 409
        r = await client.patch(
            f"/api/v1/super-admin/users/{iso_id}",
            json={"is_active": False},
            headers={"Authorization": f"Bearer {iso_token}"},
        )
        assert r.status_code == 409, f"Expected 409, got {r.status_code}: {r.text}"

        # Verify account is still active
        async with AsyncSessionLocal() as db:
            u = await db.get(User, iso_id)
            assert u.is_active is True, "Account must remain active after rejected deactivation"
    finally:
        # Restore all previously deactivated super_admins
        async with AsyncSessionLocal() as db:
            for uid_restore in deactivated_ids:
                u = await db.get(User, uid_restore)
                if u:
                    u.is_active = True
            # Also deactivate the isolated SA we created (cleanup)
            iso = await db.get(User, iso_id)
            if iso:
                iso.is_active = False
            await db.commit()


@pytest.mark.asyncio
async def test_section4_provision_admin_requires_super_admin(client):
    """Non-super-admin cannot provision a new super admin."""
    cit_token = await register_citizen(client)
    r = await client.post(
        "/api/v1/super-admin/users/provision-admin",
        json={
            "email": f"fake_{uuid.uuid4().hex[:6]}@gov.tn.in",
            "phone_number": _rand_phone(),
            "password": "Pass@1234",
            "full_name": "Fake SA",
        },
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section4_superadmin_can_provision_another_superadmin(client):
    """SUPER_ADMIN can provision a new SUPER_ADMIN."""
    admin_token = await login_superadmin(client)
    uid = uuid.uuid4().hex[:8]
    r = await client.post(
        "/api/v1/super-admin/users/provision-admin",
        json={
            "email": f"newsa_{uid}@gov.tn.in",
            "phone_number": _rand_phone(),
            "password": "SA_Pass@2024",
            "full_name": f"New SA {uid}",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    assert r.json()["user_type"] == "super_admin"


@pytest.mark.asyncio
async def test_section4_provision_duplicate_email_returns_409(client):
    """Provisioning with an existing email returns 409."""
    admin_token = await login_superadmin(client)
    admin_email = await _ensure_superadmin()
    r = await client.post(
        "/api/v1/super-admin/users/provision-admin",
        json={
            "email": admin_email,
            "phone_number": _rand_phone(),
            "password": "SA_Pass@2024",
            "full_name": "Duplicate SA",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 409


# ==============================================================================
# Section 5 — Department Management
# ==============================================================================

@pytest.mark.asyncio
async def test_section5_list_departments(client):
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/departments",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section5_create_department(client):
    """Super admin can create a new department."""
    admin_token = await login_superadmin(client)
    uid = uuid.uuid4().hex[:6].upper()
    r = await client.post(
        "/api/v1/super-admin/departments",
        json={
            "name_en": f"Test Department {uid}",
            "name_ta": f"சோதனை துறை {uid}",
            "code": f"TST{uid}",
            "hod_name": "Test HOD",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    assert "id" in r.json()


@pytest.mark.asyncio
async def test_section5_duplicate_dept_code_returns_409(client):
    """Duplicate department code returns 409."""
    admin_token = await login_superadmin(client)
    code = f"DUP{uuid.uuid4().hex[:4].upper()}"
    payload = {
        "name_en": f"Dept A {code}",
        "name_ta": f"துறை A {code}",
        "code": code,
    }
    r1 = await client.post("/api/v1/super-admin/departments", json=payload,
                           headers={"Authorization": f"Bearer {admin_token}"})
    assert r1.status_code == 201
    payload["name_en"] = f"Dept B {code}"
    payload["name_ta"] = f"துறை B {code}"
    r2 = await client.post("/api/v1/super-admin/departments", json=payload,
                           headers={"Authorization": f"Bearer {admin_token}"})
    assert r2.status_code == 409


@pytest.mark.asyncio
async def test_section5_update_department(client):
    """Super admin can update a department's HOD."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    r = await client.patch(
        f"/api/v1/super-admin/departments/{dept_id}",
        json={"hod_name": "Updated HOD Name"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section5_update_nonexistent_dept_returns_404(client):
    admin_token = await login_superadmin(client)
    r = await client.patch(
        f"/api/v1/super-admin/departments/{uuid.uuid4()}",
        json={"hod_name": "Nobody"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_section5_department_creation_creates_audit_log(client):
    """Department creation writes an audit log entry."""
    admin_token = await login_superadmin(client)
    uid = uuid.uuid4().hex[:6].upper()
    r = await client.post(
        "/api/v1/super-admin/departments",
        json={"name_en": f"Audit Test Dept {uid}", "name_ta": f"தணிக்கை {uid}", "code": f"AUD{uid}"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201
    dept_id = r.json()["id"]
    async with AsyncSessionLocal() as db:
        log = (await db.execute(
            select(AuditLog).where(
                AuditLog.action == "CREATE_DEPARTMENT",
                AuditLog.resource_id == dept_id,
            )
        )).scalar_one_or_none()
    assert log is not None


# ==============================================================================
# Section 6 — Service Management
# ==============================================================================

@pytest.mark.asyncio
async def test_section6_create_service(client):
    """Super admin can create a new government service."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    uid = uuid.uuid4().hex[:6]
    r = await client.post(
        "/api/v1/super-admin/services",
        json={
            "department_id": dept_id,
            "title_en": f"Test Service {uid}",
            "title_ta": f"சோதனை சேவை {uid}",
            "category": "Certificates",
            "description_en": "Test service description",
            "description_ta": "சோதனை சேவை விளக்கம்",
            "processing_time_days": 7,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    assert "id" in r.json()


@pytest.mark.asyncio
async def test_section6_new_service_defaults_to_unverified(client):
    """Newly created service has UNVERIFIED status."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    uid = uuid.uuid4().hex[:6]
    r = await client.post(
        "/api/v1/super-admin/services",
        json={
            "department_id": dept_id,
            "title_en": f"Unverified Svc {uid}",
            "title_ta": f"சேவை {uid}",
            "category": "Land",
            "description_en": "desc",
            "description_ta": "விளக்கம்",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    svc_id = r.json()["id"]
    async with AsyncSessionLocal() as db:
        svc = await db.get(GovernmentService, svc_id)
    assert svc.verification_status == "UNVERIFIED"


@pytest.mark.asyncio
async def test_section6_update_service_verification(client):
    """Super admin can mark a service as VERIFIED."""
    admin_token = await login_superadmin(client)
    svc_id = await _get_first_service_id()
    if not svc_id:
        pytest.skip("No service in DB")
    r = await client.patch(
        f"/api/v1/super-admin/services/{svc_id}",
        json={"verification_status": "VERIFIED", "last_verified_date": "2026-11-17"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section6_update_nonexistent_service_returns_404(client):
    admin_token = await login_superadmin(client)
    r = await client.patch(
        f"/api/v1/super-admin/services/{uuid.uuid4()}",
        json={"is_active": False},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_section6_citizen_cannot_create_service(client):
    """Citizens cannot create government services."""
    cit_token = await register_citizen(client)
    dept_id = await _get_first_dept_id()
    r = await client.post(
        "/api/v1/super-admin/services",
        json={
            "department_id": dept_id or "dept-01",
            "title_en": "Fake Service",
            "title_ta": "போலி சேவை",
            "category": "Fake",
            "description_en": "none",
            "description_ta": "none",
        },
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 7 — Scheme Management
# ==============================================================================

@pytest.mark.asyncio
async def test_section7_create_scheme(client):
    """Super admin can create a new government scheme."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    uid = uuid.uuid4().hex[:6]
    r = await client.post(
        "/api/v1/super-admin/schemes",
        json={
            "department_id": dept_id,
            "title_en": f"Test Scheme {uid}",
            "title_ta": f"சோதனை திட்டம் {uid}",
            "category": "Women Welfare",
            "benefit_summary_en": "Test benefit",
            "benefit_summary_ta": "சோதனை நலன்",
            "classification": "STATE",
            "source_authority": "Test Authority",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    assert "id" in r.json()


@pytest.mark.asyncio
async def test_section7_update_scheme_deactivate(client):
    """Super admin can deactivate a scheme (uses a fresh non-seeded scheme)."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    # Create a dedicated scheme to deactivate so seeded data is not touched
    uid = uuid.uuid4().hex[:6]
    r_create = await client.post(
        "/api/v1/super-admin/schemes",
        json={
            "department_id": dept_id,
            "title_en": f"Deactivate Test Scheme {uid}",
            "title_ta": f"செயலிழக்க திட்டம் {uid}",
            "category": "Test",
            "benefit_summary_en": "Test benefit",
            "benefit_summary_ta": "சோதனை நலன்",
            "classification": "STATE",
            "source_authority": "Test Authority",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r_create.status_code == 201, r_create.text
    scheme_id = r_create.json()["id"]
    r = await client.patch(
        f"/api/v1/super-admin/schemes/{scheme_id}",
        json={"is_active": False},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section7_update_nonexistent_scheme_returns_404(client):
    admin_token = await login_superadmin(client)
    r = await client.patch(
        f"/api/v1/super-admin/schemes/{uuid.uuid4()}",
        json={"is_active": True},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 404


# ==============================================================================
# Section 8 — Audit Log Viewer
# ==============================================================================

@pytest.mark.asyncio
async def test_section8_audit_logs_requires_auth(client):
    r = await client.get("/api/v1/super-admin/audit-logs")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section8_citizen_cannot_read_audit_logs(client):
    cit_token = await register_citizen(client)
    r = await client.get("/api/v1/super-admin/audit-logs",
                         headers={"Authorization": f"Bearer {cit_token}"})
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section8_admin_can_read_audit_logs(client):
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/audit-logs",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section8_audit_log_entries_have_expected_fields(client):
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/audit-logs?limit=5",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    for entry in r.json():
        assert "action" in entry
        assert "resource" in entry
        assert "timestamp" in entry


@pytest.mark.asyncio
async def test_section8_audit_logs_filtered_by_action(client):
    """Audit log action filter narrows results."""
    admin_token = await login_superadmin(client)
    # Create a dept so we know there's a CREATE_DEPARTMENT log
    uid = uuid.uuid4().hex[:6].upper()
    await client.post(
        "/api/v1/super-admin/departments",
        json={"name_en": f"Filter Test {uid}", "name_ta": f"வடிகட்டி {uid}", "code": f"FLT{uid}"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    r = await client.get("/api/v1/super-admin/audit-logs?action=CREATE_DEPARTMENT",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert all("CREATE_DEPARTMENT" in e["action"] for e in r.json())


# ==============================================================================
# Section 9 — System Health & AI Config Security
# ==============================================================================

@pytest.mark.asyncio
async def test_section9_system_health_requires_auth(client):
    r = await client.get("/api/v1/super-admin/system/health")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section9_system_health_returns_db_status(client):
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/system/health",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert "database" in r.json()
    assert r.json()["database"] == "CONNECTED"


@pytest.mark.asyncio
async def test_section9_ai_configs_mask_api_keys(client):
    """AI provider config response never exposes real API keys."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/super-admin/ai-configs",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    for cfg in r.json():
        # api_key must be masked or absent
        if "api_key" in cfg:
            assert cfg["api_key"] == "****MASKED****", "API key must be masked"


@pytest.mark.asyncio
async def test_section9_citizen_cannot_access_ai_configs(client):
    cit_token = await register_citizen(client)
    r = await client.get("/api/v1/super-admin/ai-configs",
                         headers={"Authorization": f"Bearer {cit_token}"})
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 10 — IDOR and Cross-Role Access
# ==============================================================================

@pytest.mark.asyncio
async def test_section10_citizen_cannot_update_user_status(client):
    """Citizen cannot deactivate other users."""
    cit_token = await register_citizen(client)
    r = await client.patch(
        f"/api/v1/super-admin/users/{uuid.uuid4()}",
        json={"is_active": False},
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section10_citizen_cannot_update_service(client):
    cit_token = await register_citizen(client)
    r = await client.patch(
        f"/api/v1/super-admin/services/{uuid.uuid4()}",
        json={"is_active": False},
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 11 — Phase 1–5 Regression
# ==============================================================================

@pytest.mark.asyncio
async def test_section11_regression_departments(client):
    r = await client.get("/api/v1/departments")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_services(client):
    r = await client.get("/api/v1/services")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_citizen_register(client):
    token = await register_citizen(client)
    assert token


@pytest.mark.asyncio
async def test_section11_regression_citizen_dashboard(client):
    token = await register_citizen(client)
    r = await client.get("/api/v1/citizen/dashboard",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_officer_dashboard_requires_auth(client):
    r = await client.get("/api/v1/officer/dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section11_regression_employee_dashboard_requires_auth(client):
    r = await client.get("/api/v1/employee/dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section11_regression_notifications_list(client):
    token = await register_citizen(client)
    r = await client.get("/api/v1/notifications",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_tasks_require_auth(client):
    r = await client.get("/api/v1/tasks")
    assert r.status_code in (401, 403)

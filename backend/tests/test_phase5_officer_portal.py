"""
GovAI Nexus - Phase 5 Officer / HOD Portal Tests
Tests officer RBAC, dashboard KPIs, application oversight, assignment,
escalation, grievance management, employee workload, SLA, reports,
notifications, audit logging, IDOR protection, and Phase 1-4 regression.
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
    GovernmentService, Department, District,
    ServiceApplication, Complaint, User,
    EmployeeProfile, OfficerProfile, AuditLog,
)
from backend.app.core.rate_limiter import login_limiter, register_limiter


# ==============================================================================
# Helpers
# ==============================================================================

def _rand_phone():
    return f"9{random.randint(100000000, 999999999)}"


async def _get_first_dept_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(Department))).scalars().first()
        return row.id if row else None


async def _get_first_district_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(District))).scalars().first()
        return row.id if row else None


async def _get_first_service_id():
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(GovernmentService))).scalars().first()
        return row.id if row else None


async def _get_dept_id_for_service(service_id: str):
    async with AsyncSessionLocal() as db:
        svc = await db.get(GovernmentService, service_id)
        return svc.department_id if svc else None


async def _ensure_superadmin() -> str:
    email = "superadmin_p5@govai.tn.gov.in"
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


async def provision_officer(client: AsyncClient, admin_token: str, dept_id: str, user_type: str = "officer"):
    uid = uuid.uuid4().hex[:8]
    email = f"officer_{uid}@gov.tn.in"
    r = await client.post(
        "/api/v1/officer/provision",
        json={
            "email": email,
            "phone_number": _rand_phone(),
            "password": "OfficerPass@2024",
            "full_name": f"Officer {uid}",
            "officer_code": f"OFC{uid.upper()}",
            "department_id": dept_id,
            "designation": "Assistant Commissioner",
            "user_type": user_type,
            "preferred_language": "en",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    login_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": email, "password": "OfficerPass@2024"
    })
    assert login_r.status_code == 200, login_r.text
    return login_r.json()["access_token"], r.json()["user_id"], dept_id


async def provision_employee(client: AsyncClient, admin_token: str, dept_id: str):
    uid = uuid.uuid4().hex[:8]
    email = f"emp_p5_{uid}@gov.tn.in"
    r = await client.post(
        "/api/v1/auth/provision-employee",
        json={
            "email": email,
            "phone_number": _rand_phone(),
            "password": "EmpPass@2024",
            "full_name": f"Employee {uid}",
            "employee_code": f"EMP{uid.upper()}",
            "department_id": dept_id,
            "designation": "Assistant",
            "preferred_language": "en",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    login_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": email, "password": "EmpPass@2024"
    })
    assert login_r.status_code == 200, login_r.text
    return login_r.json()["access_token"], r.json()["user_id"], dept_id


async def register_citizen(client: AsyncClient):
    uid = uuid.uuid4().hex[:8]
    payload = {
        "email": f"citizen_p5_{uid}@test.com",
        "phone_number": _rand_phone(),
        "password": "Test@1234",
        "full_name": f"Test Citizen {uid}",
        "preferred_language": "en",
        "consent_accepted": True,
    }
    r = await client.post("/api/v1/auth/register", json=payload)
    assert r.status_code == 201, r.text
    return r.json()["access_token"]


async def submit_app(client: AsyncClient, token: str, service_id: str) -> str:
    dist_id = await _get_first_district_id()
    r = await client.post(
        "/api/v1/applications",
        json={
            "service_id": service_id,
            "district_id": dist_id or "dist-01",
            "applicant_name": "Test Citizen",
            "form_data": {"purpose": "Test"},
            "uploaded_document_ids": [],
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


async def submit_complaint(client: AsyncClient, token: str, dept_id: str) -> str:
    dist_id = await _get_first_district_id()
    r = await client.post(
        "/api/v1/complaints",
        json={
            "department_id": dept_id,
            "district_id": dist_id or "dist-01",
            "category": "SERVICE_DELAY",
            "subject": "Test grievance",
            "description": "Testing complaint for Phase 5",
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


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
# Section 1 — Officer Authentication & RBAC
# ==============================================================================

@pytest.mark.asyncio
async def test_section1_officer_dashboard_requires_auth(client):
    """Unauthenticated GET /officer/dashboard returns 401 or 403."""
    r = await client.get("/api/v1/officer/dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_access_officer_dashboard(client):
    """Citizen JWT cannot access /officer/dashboard."""
    token = await register_citizen(client)
    r = await client.get("/api/v1/officer/dashboard",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_provision_officer(client):
    """Citizen cannot provision a new officer."""
    token = await register_citizen(client)
    dept_id = await _get_first_dept_id()
    r = await client.post(
        "/api/v1/officer/provision",
        json={
            "email": f"fake_{uuid.uuid4().hex[:6]}@gov.tn.in",
            "phone_number": _rand_phone(),
            "password": "Pass@1234",
            "full_name": "Fake Officer",
            "officer_code": "FAKE01",
            "department_id": dept_id or "dept-01",
            "designation": "Fake",
            "user_type": "officer",
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_officer_cannot_provision_officer(client):
    """An officer cannot provision another officer (SUPER_ADMIN only)."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.post(
        "/api/v1/officer/provision",
        json={
            "email": f"fake_{uuid.uuid4().hex[:6]}@gov.tn.in",
            "phone_number": _rand_phone(),
            "password": "Pass@1234",
            "full_name": "Fake Officer 2",
            "officer_code": f"FAKE{uuid.uuid4().hex[:4].upper()}",
            "department_id": dept_id or "dept-01",
            "designation": "Fake",
            "user_type": "officer",
        },
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 2 — Officer Provisioning (SUPER_ADMIN only)
# ==============================================================================

@pytest.mark.asyncio
async def test_section2_superadmin_can_provision_officer(client):
    """SUPER_ADMIN can provision an officer."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    _, user_id, _ = await provision_officer(client, admin_token, dept_id)
    # Verify officer_profile row was created
    async with AsyncSessionLocal() as db:
        profile = (await db.execute(
            select(OfficerProfile).where(OfficerProfile.user_id == user_id)
        )).scalar_one_or_none()
    assert profile is not None


@pytest.mark.asyncio
async def test_section2_superadmin_can_provision_hod(client):
    """SUPER_ADMIN can provision a HOD (user_type='hod')."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    uid = uuid.uuid4().hex[:8]
    r = await client.post(
        "/api/v1/officer/provision",
        json={
            "email": f"hod_{uid}@gov.tn.in",
            "phone_number": _rand_phone(),
            "password": "HodPass@2024",
            "full_name": f"HOD {uid}",
            "officer_code": f"HOD{uid.upper()}",
            "department_id": dept_id,
            "designation": "Head of Department",
            "user_type": "hod",
            "preferred_language": "en",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201, r.text
    assert r.json()["user_type"] == "hod"


@pytest.mark.asyncio
async def test_section2_duplicate_officer_code_rejected(client):
    """Duplicate officer_code returns 409."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_code = f"DUP{uuid.uuid4().hex[:6].upper()}"
    payload = {
        "email": f"dup1_{uuid.uuid4().hex[:6]}@gov.tn.in",
        "phone_number": _rand_phone(),
        "password": "Pass@1234",
        "full_name": "Dup Officer 1",
        "officer_code": officer_code,
        "department_id": dept_id or "dept-01",
        "designation": "Test",
        "user_type": "officer",
    }
    r1 = await client.post("/api/v1/officer/provision", json=payload,
                           headers={"Authorization": f"Bearer {admin_token}"})
    assert r1.status_code == 201, r1.text
    payload["email"] = f"dup2_{uuid.uuid4().hex[:6]}@gov.tn.in"
    payload["phone_number"] = _rand_phone()
    r2 = await client.post("/api/v1/officer/provision", json=payload,
                           headers={"Authorization": f"Bearer {admin_token}"})
    assert r2.status_code == 409


@pytest.mark.asyncio
async def test_section2_provisioning_creates_audit_log(client):
    """Officer provisioning creates an PROVISION_OFFICER audit log entry."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    _, user_id, _ = await provision_officer(client, admin_token, dept_id)
    async with AsyncSessionLocal() as db:
        log = (await db.execute(
            select(AuditLog).where(
                AuditLog.action == "PROVISION_OFFICER",
                AuditLog.resource_id == user_id
            )
        )).scalar_one_or_none()
    assert log is not None


# ==============================================================================
# Section 3 — Officer Dashboard KPIs
# ==============================================================================

@pytest.mark.asyncio
async def test_section3_officer_dashboard_returns_kpis(client):
    """Authenticated officer gets KPI payload with expected fields."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200, r.text
    data = r.json()
    for field in ("total_applications", "pending", "under_review", "approved",
                  "rejected", "delayed_sla", "active_employees",
                  "open_grievances", "sla_compliance_pct", "avg_turnaround_days"):
        assert field in data, f"Missing field: {field}"


@pytest.mark.asyncio
async def test_section3_superadmin_dashboard_covers_all_depts(client):
    """SUPER_ADMIN dashboard KPIs are not dept-restricted."""
    admin_token = await login_superadmin(client)
    r = await client.get("/api/v1/officer/dashboard",
                         headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert isinstance(data["total_applications"], int)


@pytest.mark.asyncio
async def test_section3_sla_compliance_pct_valid_range(client):
    """SLA compliance percentage is between 0 and 100."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard",
                         headers={"Authorization": f"Bearer {officer_token}"})
    pct = r.json()["sla_compliance_pct"]
    assert 0.0 <= pct <= 100.0


# ==============================================================================
# Section 4 — Application Oversight
# ==============================================================================

@pytest.mark.asyncio
async def test_section4_officer_can_list_dept_applications(client):
    """Officer can list applications in their department."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/applications",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200, r.text
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section4_application_list_has_expected_fields(client):
    """Each application summary has required fields."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    # Submit an app first
    svc_id = await _get_first_service_id()
    if not svc_id:
        pytest.skip("No service in DB")
    cit_token = await register_citizen(client)
    await submit_app(client, cit_token, svc_id)
    r = await client.get("/api/v1/officer/dashboard/applications",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    if r.json():
        item = r.json()[0]
        for f in ("id", "application_number", "service_name", "current_status", "submitted_at"):
            assert f in item, f"Missing field {f}"


@pytest.mark.asyncio
async def test_section4_application_list_status_filter(client):
    """Status filter returns only matching applications."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/applications?status_filter=SUBMITTED",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    for item in r.json():
        assert item["current_status"] == "SUBMITTED"


# ==============================================================================
# Section 5 — Application Escalation
# ==============================================================================

@pytest.mark.asyncio
async def test_section5_officer_can_escalate_application(client):
    """Officer can escalate an application in their department."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    svc_id = await _get_first_service_id()
    if not svc_id:
        pytest.skip("No service in DB")
    # Submit as citizen
    cit_token = await register_citizen(client)
    app_id = await submit_app(client, cit_token, svc_id)
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.post(
        f"/api/v1/officer/applications/{app_id}/escalate",
        json={"reason": "SLA breach risk"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code == 200, r.text
    assert "escalated" in r.json()["message"].lower()


@pytest.mark.asyncio
async def test_section5_escalate_nonexistent_app_returns_404(client):
    """Escalating a non-existent application returns 404."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.post(
        "/api/v1/officer/applications/nonexistent-id/escalate",
        json={"reason": "test"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_section5_citizen_cannot_escalate_application(client):
    """Citizen cannot call officer escalate endpoint."""
    cit_token = await register_citizen(client)
    r = await client.post(
        "/api/v1/officer/applications/fake-id/escalate",
        json={"reason": "test"},
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 6 — Application Reassignment
# ==============================================================================

@pytest.mark.asyncio
async def test_section6_officer_can_reassign_application(client):
    """Officer can reassign an application to an employee in their dept."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    svc_id = await _get_first_service_id()
    if not svc_id:
        pytest.skip("No service in DB")
    cit_token = await register_citizen(client)
    app_id = await submit_app(client, cit_token, svc_id)
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    _, emp_user_id, _ = await provision_employee(client, admin_token, dept_id)
    r = await client.post(
        f"/api/v1/officer/applications/{app_id}/reassign",
        json={"target_employee_user_id": emp_user_id, "reason": "Better expertise"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code == 200, r.text
    assert "reassigned" in r.json()["message"].lower()


@pytest.mark.asyncio
async def test_section6_reassign_nonexistent_employee_returns_404(client):
    """Reassigning to a nonexistent employee returns 404."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    svc_id = await _get_first_service_id()
    if not svc_id or not dept_id:
        pytest.skip("No service/dept in DB")
    cit_token = await register_citizen(client)
    app_id = await submit_app(client, cit_token, svc_id)
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.post(
        f"/api/v1/officer/applications/{app_id}/reassign",
        json={"target_employee_user_id": str(uuid.uuid4()), "reason": "Test"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code == 404


# ==============================================================================
# Section 7 — Grievance Oversight
# ==============================================================================

@pytest.mark.asyncio
async def test_section7_officer_can_list_grievances(client):
    """Officer can list grievances in their department."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/grievances",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section7_officer_can_escalate_grievance(client):
    """Officer can escalate a complaint in their department."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    cit_token = await register_citizen(client)
    complaint_id = await submit_complaint(client, cit_token, dept_id)
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.post(
        f"/api/v1/officer/grievances/{complaint_id}/escalate",
        json={"reason": "Requires higher authority"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    assert r.status_code == 200, r.text
    # Verify status changed
    async with AsyncSessionLocal() as db:
        complaint = await db.get(Complaint, complaint_id)
    assert complaint.status == "ESCALATED"


@pytest.mark.asyncio
async def test_section7_citizen_cannot_escalate_grievance(client):
    """Citizen cannot use officer grievance escalation endpoint."""
    cit_token = await register_citizen(client)
    r = await client.post(
        "/api/v1/officer/grievances/fake-id/escalate",
        json={"reason": "test"},
        headers={"Authorization": f"Bearer {cit_token}"},
    )
    assert r.status_code in (401, 403)


# ==============================================================================
# Section 8 — Employee Workload
# ==============================================================================

@pytest.mark.asyncio
async def test_section8_officer_can_view_employee_workload(client):
    """Officer can view employee workload for their department."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/employees",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section8_workload_items_have_expected_fields(client):
    """Employee workload items have required fields."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    # Ensure there's at least one employee in the dept
    await provision_employee(client, admin_token, dept_id)
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/employees",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    if r.json():
        item = r.json()[0]
        for f in ("user_id", "email", "employee_code", "designation"):
            assert f in item


# ==============================================================================
# Section 9 — Department Reports
# ==============================================================================

@pytest.mark.asyncio
async def test_section9_officer_can_view_reports(client):
    """Officer can view service-wise department reports."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department in DB")
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/reports",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section9_reports_have_expected_fields(client):
    """Report items contain required analytics fields."""
    admin_token = await login_superadmin(client)
    dept_id = await _get_first_dept_id()
    officer_token, _, _ = await provision_officer(client, admin_token, dept_id)
    r = await client.get("/api/v1/officer/dashboard/reports",
                         headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    for item in r.json():
        for f in ("service_name", "total", "approved", "rejected", "pending", "sla_breach"):
            assert f in item


# ==============================================================================
# Section 10 — IDOR Protection
# ==============================================================================

@pytest.mark.asyncio
async def test_section10_officer_cannot_escalate_other_dept_app(client):
    """Officer from dept A cannot escalate an application from dept B."""
    admin_token = await login_superadmin(client)
    depts = []
    async with AsyncSessionLocal() as db:
        rows = (await db.execute(select(Department))).scalars().all()
        depts = [r.id for r in rows]
    if len(depts) < 2:
        pytest.skip("Need at least 2 departments")
    dept_a, dept_b = depts[0], depts[1]
    # Submit app for a service in dept_b
    async with AsyncSessionLocal() as db:
        svc = (await db.execute(
            select(GovernmentService).where(GovernmentService.department_id == dept_b)
        )).scalars().first()
    if not svc:
        pytest.skip("No service in dept_b")
    cit_token = await register_citizen(client)
    app_id = await submit_app(client, cit_token, svc.id)
    # Officer from dept_a
    officer_token, _, _ = await provision_officer(client, admin_token, dept_a)
    r = await client.post(
        f"/api/v1/officer/applications/{app_id}/escalate",
        json={"reason": "IDOR test"},
        headers={"Authorization": f"Bearer {officer_token}"},
    )
    # Should be 403 (outside dept) or 404 (service not visible)
    assert r.status_code in (403, 404)


# ==============================================================================
# Section 11 — Phase 1–4 Regression
# ==============================================================================

@pytest.mark.asyncio
async def test_section11_regression_departments_list(client):
    r = await client.get("/api/v1/departments")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_services_list(client):
    r = await client.get("/api/v1/services")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_citizen_register_login(client):
    token = await register_citizen(client)
    assert token


@pytest.mark.asyncio
async def test_section11_regression_citizen_dashboard(client):
    token = await register_citizen(client)
    r = await client.get("/api/v1/citizen/dashboard",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_notifications_list(client):
    token = await register_citizen(client)
    r = await client.get("/api/v1/notifications",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section11_regression_tasks_list_requires_auth(client):
    r = await client.get("/api/v1/tasks")
    assert r.status_code in (401, 403)

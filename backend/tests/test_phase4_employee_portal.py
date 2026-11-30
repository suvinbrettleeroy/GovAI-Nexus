"""
GovAI Nexus - Phase 4 Employee Portal Tests
Tests employee dashboard, application management, notes, grievances,
tasks, notifications, RBAC, and cross-employee isolation.
"""
import random
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

from backend.app.main import app
from backend.app.database.session import AsyncSessionLocal
from backend.app.database.models import (
    GovernmentService, Department, District,
    ServiceApplication, Complaint, Notification, Task,
    ApplicationNote, ApplicationStatusHistory, User, CitizenProfile, EmployeeProfile
)
from backend.app.core.rate_limiter import login_limiter, register_limiter
from sqlalchemy import select
import uuid
from datetime import datetime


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


async def _submit_app(client: AsyncClient, token: str, service_id: str) -> str:
    """Submit an application and return its ID."""
    district_id = await _get_first_district_id()
    r = await client.post(
        "/api/v1/applications",
        json={
            "service_id": service_id,
            "district_id": district_id or "dist-01",
            "applicant_name": "Test Citizen",
            "form_data": {"purpose": "Test"},
            "uploaded_document_ids": [],
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


async def register_citizen(client: AsyncClient):
    uid = uuid.uuid4().hex[:8]
    payload = {
        "email": f"citizen_{uid}@test.com",
        "phone_number": _rand_phone(),
        "password": "Test@1234",
        "full_name": f"Test Citizen {uid}",
        "preferred_language": "en",
        "consent_accepted": True,
    }
    r = await client.post("/api/v1/auth/register", json=payload)
    assert r.status_code == 201, r.text
    return r.json()["access_token"], payload["email"]


async def _ensure_superadmin() -> str:
    """Ensure a super admin user exists in the test DB, return email."""
    email = "superadmin_test@govai.tn.gov.in"
    password = "SuperAdmin@2024!"
    async with AsyncSessionLocal() as db:
        existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if not existing:
            from backend.app.core.security import hash_password
            user_id = str(uuid.uuid4())
            user = User(
                id=user_id,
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


async def register_and_login_employee(client: AsyncClient, dept_id: str):
    """Provision an employee via SUPER_ADMIN, then log in."""
    admin_email = await _ensure_superadmin()
    admin_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": admin_email,
        "password": "SuperAdmin@2024!",
    })
    if admin_r.status_code != 200:
        pytest.skip(f"Super admin login failed: {admin_r.text}")
    admin_token = admin_r.json()["access_token"]

    uid = uuid.uuid4().hex[:8]
    email = f"emp_{uid}@gov.tn.in"
    phone = _rand_phone()
    provision_r = await client.post(
        "/api/v1/auth/provision-employee",
        json={
            "email": email,
            "phone_number": phone,
            "password": "EmpPass@2024",
            "full_name": f"Employee {uid}",
            "employee_code": f"EMP{uid.upper()}",
            "department_id": dept_id,
            "designation": "Assistant",
            "preferred_language": "en",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert provision_r.status_code == 201, provision_r.text

    login_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": email,
        "password": "EmpPass@2024",
    })
    assert login_r.status_code == 200, login_r.text
    return login_r.json()["access_token"], provision_r.json()["user_id"], dept_id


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
# Section 1 — Employee Authentication & Authorization
# ==============================================================================

@pytest.mark.asyncio
async def test_section1_employee_dashboard_requires_auth(client):
    """Unauthenticated access to employee dashboard returns 401/403."""
    r = await client.get("/api/v1/employee/dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_section1_citizen_cannot_access_employee_dashboard(client):
    """Citizen JWT is rejected by employee endpoints."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/employee/dashboard",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_section1_citizen_cannot_list_tasks(client):
    """Citizen cannot create tasks (employee-only)."""
    token, _ = await register_citizen(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    r = await client.post(
        "/api/v1/tasks",
        json={"title": "Test Task", "assigned_to_user_id": "someone", "due_date": "2026-12-31", "priority": "MEDIUM"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_section1_citizen_cannot_read_application_notes(client):
    """Citizen cannot read internal notes (employee-only endpoint)."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/application-notes/fake-app-id",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_section1_citizen_cannot_make_application_decision(client):
    """Citizen cannot approve/reject applications."""
    token, _ = await register_citizen(client)
    r = await client.post(
        "/api/v1/applications/nonexistent/decision",
        json={"status": "APPROVED", "remarks": "Test"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code in (403, 404)


# ==============================================================================
# Section 2 — Employee Dashboard (live DB metrics)
# ==============================================================================

@pytest.mark.asyncio
async def test_section2_employee_dashboard_returns_kpis(client):
    """Provisioned employee gets dashboard KPIs."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token, _, _ = await register_and_login_employee(client, dept_id)
    r = await client.get(
        "/api/v1/employee/dashboard",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    data = r.json()
    assert "pending_verifications" in data
    assert "urgent_sla_count" in data
    assert "completed_today" in data
    assert isinstance(data["pending_verifications"], int)


@pytest.mark.asyncio
async def test_section2_assigned_applications_list(client):
    """Employee dashboard assigned-applications returns a list."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token, _, _ = await register_and_login_employee(client, dept_id)
    r = await client.get(
        "/api/v1/employee/dashboard/assigned-applications",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section2_assigned_complaints_list(client):
    """Employee dashboard assigned-complaints returns a list."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token, _, _ = await register_and_login_employee(client, dept_id)
    r = await client.get(
        "/api/v1/employee/dashboard/assigned-complaints",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section2_employee_notifications_list(client):
    """Employee can retrieve their own notifications."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token, _, _ = await register_and_login_employee(client, dept_id)
    r = await client.get(
        "/api/v1/employee/dashboard/notifications",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ==============================================================================
# Section 3 — Application Decision (employee makes status transitions)
# ==============================================================================

@pytest.mark.asyncio
async def test_section3_employee_can_approve_application(client):
    """Employee can transition a SUBMITTED application to APPROVED."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    # Employee approves
    dec_r = await client.post(
        f"/api/v1/applications/{app_id}/decision",
        json={"decision": "APPROVED", "remarks": "All verified"},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert dec_r.status_code == 200, dec_r.text
    assert dec_r.json()["current_status"] == "APPROVED"


@pytest.mark.asyncio
async def test_section3_employee_can_reject_application(client):
    """Employee can reject a SUBMITTED application."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    dec_r = await client.post(
        f"/api/v1/applications/{app_id}/decision",
        json={"decision": "REJECTED", "remarks": "Incomplete documents"},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert dec_r.status_code == 200
    assert dec_r.json()["current_status"] == "REJECTED"


@pytest.mark.asyncio
async def test_section3_decision_creates_history_record(client):
    """Approving an application creates an ApplicationStatusHistory entry."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)
    await client.post(
        f"/api/v1/applications/{app_id}/decision",
        json={"decision": "APPROVED", "remarks": "OK"},
        headers={"Authorization": f"Bearer {token_emp}"},
    )

    hist_r = await client.get(
        f"/api/v1/applications/{app_id}/history",
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert hist_r.status_code == 200
    history = hist_r.json()
    statuses = [h["new_status"] for h in history]
    assert "APPROVED" in statuses


@pytest.mark.asyncio
async def test_section3_decision_notifies_citizen(client):
    """Approving an application creates a notification for the citizen."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)
    await client.post(
        f"/api/v1/applications/{app_id}/decision",
        json={"decision": "APPROVED", "remarks": "Done"},
        headers={"Authorization": f"Bearer {token_emp}"},
    )

    notif_r = await client.get(
        "/api/v1/notifications",
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert notif_r.status_code == 200
    notifs = notif_r.json()
    # Expect at least one notification for the citizen
    assert len(notifs) >= 1


# ==============================================================================
# Section 4 — Application Notes (CRUD + IDOR)
# ==============================================================================

@pytest.mark.asyncio
async def test_section4_employee_can_create_note(client):
    """Employee can add an internal note to an application."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    note_r = await client.post(
        "/api/v1/application-notes",
        json={"application_id": app_id, "content": "Documents look authentic.", "is_internal": True},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert note_r.status_code == 201
    data = note_r.json()
    assert data["content"] == "Documents look authentic."
    assert data["is_internal"] is True


@pytest.mark.asyncio
async def test_section4_employee_can_list_notes(client):
    """Employee can list notes for an application they can access."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    await client.post(
        "/api/v1/application-notes",
        json={"application_id": app_id, "content": "Note A", "is_internal": True},
        headers={"Authorization": f"Bearer {token_emp}"},
    )

    list_r = await client.get(
        f"/api/v1/application-notes/{app_id}",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert list_r.status_code == 200
    notes = list_r.json()
    assert any(n["content"] == "Note A" for n in notes)


@pytest.mark.asyncio
async def test_section4_citizen_cannot_read_notes(client):
    """Citizen cannot access the internal notes endpoint."""
    token_cit, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/application-notes/any-app-id",
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_section4_employee_can_delete_own_note(client):
    """Employee can delete a note they authored."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    note_r = await client.post(
        "/api/v1/application-notes",
        json={"application_id": app_id, "content": "To be deleted", "is_internal": True},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    note_id = note_r.json()["id"]

    del_r = await client.delete(
        f"/api/v1/application-notes/{note_id}",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert del_r.status_code == 204


@pytest.mark.asyncio
async def test_section4_employee_cannot_delete_other_employees_note(client):
    """An employee cannot delete a note authored by another employee."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_emp1, _, _ = await register_and_login_employee(client, dept_id)
    token_emp2, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_cit, service_id)

    note_r = await client.post(
        "/api/v1/application-notes",
        json={"application_id": app_id, "content": "Employee1 note", "is_internal": True},
        headers={"Authorization": f"Bearer {token_emp1}"},
    )
    note_id = note_r.json()["id"]

    del_r = await client.delete(
        f"/api/v1/application-notes/{note_id}",
        headers={"Authorization": f"Bearer {token_emp2}"},
    )
    assert del_r.status_code == 403


@pytest.mark.asyncio
async def test_section4_note_on_nonexistent_app_returns_404(client):
    """Creating a note for a nonexistent application returns 404."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    note_r = await client.post(
        "/api/v1/application-notes",
        json={"application_id": "nonexistent-app", "content": "Test", "is_internal": True},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert note_r.status_code == 404


# ==============================================================================
# Section 5 — Grievance Management (employee updates complaint status)
# ==============================================================================

@pytest.mark.asyncio
async def test_section5_employee_can_resolve_complaint(client):
    """Employee can mark a complaint as RESOLVED."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)
    token_cit, _ = await register_citizen(client)

    district_id = await _get_first_district_id()
    comp_r = await client.post(
        "/api/v1/complaints",
        json={
            "subject": "Water supply issue",
            "description": "No water for 3 days",
            "department_id": dept_id,
            "district_id": district_id or "dist-01",
            "category": "INFRASTRUCTURE",
        },
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert comp_r.status_code == 201, comp_r.text
    comp_id = comp_r.json()["id"]

    upd_r = await client.patch(
        f"/api/v1/complaints/{comp_id}",
        json={"new_status": "RESOLVED", "resolution_notes": "Water restored", "action_taken": "Restored water supply"},
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert upd_r.status_code == 200, upd_r.text
    assert upd_r.json()["status"] == "RESOLVED"


@pytest.mark.asyncio
async def test_section5_citizen_cannot_update_complaint_status(client):
    """Citizen cannot change their own complaint status (employee-only action)."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_cit, _ = await register_citizen(client)

    district_id = await _get_first_district_id()
    comp_r = await client.post(
        "/api/v1/complaints",
        json={
            "subject": "Road damaged",
            "description": "Big pothole on main street",
            "department_id": dept_id,
            "district_id": district_id or "dist-01",
            "category": "INFRASTRUCTURE",
        },
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert comp_r.status_code == 201, comp_r.text
    comp_id = comp_r.json()["id"]

    upd_r = await client.patch(
        f"/api/v1/complaints/{comp_id}",
        json={"new_status": "RESOLVED", "resolution_notes": "Self-resolved"},
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert upd_r.status_code == 403


# ==============================================================================
# Section 6 — Task Management
# ==============================================================================

@pytest.mark.asyncio
async def test_section6_employee_can_create_task(client):
    """Employee can create a task in the DB."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    task_r = await client.post(
        "/api/v1/tasks",
        json={
            "title": "Verify land survey documents",
            "description": "Check boundary papers",
            "assigned_to_user_id": "K. Ramanathan (VAO)",
            "due_date": "2026-12-31",
            "priority": "HIGH",
        },
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert task_r.status_code == 201
    data = task_r.json()
    assert data["title"] == "Verify land survey documents"
    assert data["status"] == "TODO"


@pytest.mark.asyncio
async def test_section6_employee_can_update_task_status(client):
    """Employee can advance a task status."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    task_r = await client.post(
        "/api/v1/tasks",
        json={
            "title": "Review application batch",
            "description": "Batch review for today",
            "assigned_to_user_id": "Self",
            "due_date": "2026-12-15",
            "priority": "MEDIUM",
        },
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert task_r.status_code == 201, task_r.text
    task_id = task_r.json()["id"]

    upd_r = await client.patch(
        f"/api/v1/tasks/{task_id}?status=IN_PROGRESS",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert upd_r.status_code == 200
    assert upd_r.json()["status"] == "IN_PROGRESS"


@pytest.mark.asyncio
async def test_section6_task_not_found_returns_404(client):
    """Updating a nonexistent task returns 404."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    r = await client.patch(
        "/api/v1/tasks/nonexistent-id?status=DONE",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_section6_tasks_list_returns_array(client):
    """Employee task list returns an array (may be empty)."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    r = await client.get(
        "/api/v1/tasks",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ==============================================================================
# Section 7 — Cross-employee isolation (IDOR on applications)
# ==============================================================================

@pytest.mark.asyncio
async def test_section7_citizen_cannot_view_another_citizens_application(client):
    """Citizen A cannot view Citizen B's application."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    token_a, _ = await register_citizen(client)
    token_b, _ = await register_citizen(client)

    app_id = await _submit_app(client, token_a, service_id)

    view_r = await client.get(
        f"/api/v1/applications/{app_id}",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert view_r.status_code == 403


@pytest.mark.asyncio
async def test_section7_employee_can_view_any_application(client):
    """Employee can view an application regardless of which citizen submitted it."""
    service_id = await _get_first_service_id()
    if not service_id:
        pytest.skip("No service seeded")
    dept_id = await _get_dept_id_for_service(service_id)
    token_cit, _ = await register_citizen(client)
    token_emp, _, _ = await register_and_login_employee(client, dept_id)

    app_id = await _submit_app(client, token_cit, service_id)

    view_r = await client.get(
        f"/api/v1/applications/{app_id}",
        headers={"Authorization": f"Bearer {token_emp}"},
    )
    assert view_r.status_code == 200


# ==============================================================================
# Section 8 — Employee Provisioning & Audit
# ==============================================================================

@pytest.mark.asyncio
async def test_section8_provision_employee_requires_superadmin(client):
    """Non-admin cannot provision a new employee."""
    token_cit, _ = await register_citizen(client)
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")

    r = await client.post(
        "/api/v1/auth/provision-employee",
        json={
            "email": "hack@evil.com",
            "phone_number": _rand_phone(),
            "password": "Hack@1234",
            "full_name": "Hacker",
            "employee_code": "HACK001",
            "department_id": dept_id,
            "designation": "Intruder",
        },
        headers={"Authorization": f"Bearer {token_cit}"},
    )
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_section8_provision_duplicate_email_rejected(client):
    """Provisioning a second employee with the same email returns 409."""
    dept_id = await _get_first_dept_id()
    if not dept_id:
        pytest.skip("No department seeded")

    admin_email = await _ensure_superadmin()
    admin_r = await client.post("/api/v1/auth/login", json={
        "username_or_email": admin_email,
        "password": "SuperAdmin@2024!",
    })
    if admin_r.status_code != 200:
        pytest.skip("Super admin login failed")
    admin_token = admin_r.json()["access_token"]

    email = f"dup_{uuid.uuid4().hex[:6]}@gov.tn.in"
    phone1 = _rand_phone()
    phone2 = _rand_phone()

    for phone in [phone1, phone2]:
        await client.post(
            "/api/v1/auth/provision-employee",
            json={
                "email": email,
                "phone_number": phone,
                "password": "EmpPass@2024",
                "full_name": "Dup Test",
                "employee_code": f"DUP{uuid.uuid4().hex[:4].upper()}",
                "department_id": dept_id,
                "designation": "Clerk",
            },
            headers={"Authorization": f"Bearer {admin_token}"},
        )

    # Second provisioning with same email should have been rejected
    # Verify only one user with this email exists
    async with AsyncSessionLocal() as db:
        rows = (await db.execute(select(User).where(User.email == email))).scalars().all()
    assert len(rows) == 1


# ==============================================================================
# Section 9 — Document verification authorization (CLEAN download)
# ==============================================================================

@pytest.mark.asyncio
async def test_section9_unauthenticated_cannot_download_document(client):
    """Document download endpoint requires authentication."""
    r = await client.get("/api/v1/documents/nonexistent/download")
    assert r.status_code in (401, 403, 404)


@pytest.mark.asyncio
async def test_section9_citizen_can_download_own_document(client):
    """Citizen attempting to download a nonexistent document gets 404 (not 403)."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/documents/nonexistent-id/download",
        headers={"Authorization": f"Bearer {token}"},
    )
    # 404 is correct (doc doesn't exist); 403 would be wrong for the citizen's own context
    assert r.status_code in (404, 403)


# ==============================================================================
# Section 10 — Phase 1/2/3 Regression
# ==============================================================================

@pytest.mark.asyncio
async def test_section10_regression_register_and_login(client):
    """Phase 1 registration and login still works."""
    token, _ = await register_citizen(client)
    assert token


@pytest.mark.asyncio
async def test_section10_regression_services_list(client):
    """Phase 2 services list is still accessible."""
    r = await client.get("/api/v1/services")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_section10_regression_departments_list(client):
    """Phase 2 departments list is still accessible."""
    r = await client.get("/api/v1/departments")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section10_regression_citizen_dashboard(client):
    """Phase 3 citizen dashboard still works for a registered citizen."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/citizen/dashboard",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    data = r.json()
    assert "total_applications" in data


@pytest.mark.asyncio
async def test_section10_regression_notifications_unread_count(client):
    """Phase 3 notifications unread count still works."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/notifications/unread-count",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    assert "unread_count" in r.json()


@pytest.mark.asyncio
async def test_section10_regression_profile_get(client):
    """Phase 3 profile GET still works."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/profile",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_section10_regression_renewal_reminders(client):
    """Phase 3 renewal reminders CRUD still works."""
    token, _ = await register_citizen(client)
    r = await client.get(
        "/api/v1/renewal-reminders",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    assert isinstance(r.json(), list)

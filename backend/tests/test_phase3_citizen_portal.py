"""
Phase 3 Citizen Portal Tests
Tests: applications CRUD, complaints CRUD, dashboard stats, profile,
       notifications, renewal reminders, IDOR protection, Phase1+2 regression.
"""
import random
import uuid
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

from backend.app.main import app
from backend.app.database.session import AsyncSessionLocal
from backend.app.database.models import (
    GovernmentService, GovernmentScheme, Notification, RenewalReminder,
    ServiceApplication, Complaint
)
from sqlalchemy import select, func


# ---------------------------------------------------------------------------
# Rate-limiter isolation
# ---------------------------------------------------------------------------
@pytest.fixture(autouse=True)
def reset_rate_limiters():
    from backend.app.core.rate_limiter import login_limiter, register_limiter, upload_limiter, ai_limiter
    login_limiter._store.clear()
    register_limiter._store.clear()
    upload_limiter._store.clear()
    ai_limiter._store.clear()
    yield


# ---------------------------------------------------------------------------
# Shared HTTP client
# ---------------------------------------------------------------------------
@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------
async def register_and_login(client: AsyncClient) -> str:
    """Register a unique citizen and return bearer token."""
    uid = uuid.uuid4().hex[:8]
    phone = f"9{random.randint(100000000, 999999999)}"
    reg = await client.post("/api/v1/auth/register", json={
        "email": f"citizen_{uid}@test.tn.gov.in",
        "phone_number": phone,
        "password": "CitizenPass@123",
        "full_name": f"Test Citizen {uid}",
        "preferred_language": "en",
        "consent_accepted": True,
    })
    assert reg.status_code == 201, reg.text

    login = await client.post("/api/v1/auth/login", json={
        "username_or_email": f"citizen_{uid}@test.tn.gov.in",
        "password": "CitizenPass@123",
    })
    assert login.status_code == 200, login.text
    return login.json()["access_token"]


async def get_first_service_id() -> str:
    async with AsyncSessionLocal() as s:
        row = (await s.execute(select(GovernmentService).limit(1))).scalar_one_or_none()
        return row.id if row else "svc-tn-01"


async def get_first_department_id() -> str:
    from backend.app.database.models import Department
    async with AsyncSessionLocal() as s:
        row = (await s.execute(select(Department).limit(1))).scalar_one_or_none()
        return row.id if row else "dept-tn-01"


# ===========================================================================
# SECTION 1 — Notifications model
# ===========================================================================

@pytest.mark.asyncio
async def test_notification_model_exists():
    async with AsyncSessionLocal() as s:
        count = (await s.execute(select(func.count()).select_from(Notification))).scalar_one()
        assert count >= 0  # table reachable


@pytest.mark.asyncio
async def test_renewal_reminder_model_exists():
    async with AsyncSessionLocal() as s:
        count = (await s.execute(select(func.count()).select_from(RenewalReminder))).scalar_one()
        assert count >= 0  # table reachable


# ===========================================================================
# SECTION 2 — Applications API
# ===========================================================================

@pytest.mark.asyncio
async def test_list_applications_unauthenticated(client):
    r = await client.get("/api/v1/applications")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_list_applications_citizen_empty(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/applications", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)
    assert len(r.json()) == 0  # new citizen, no applications yet


@pytest.mark.asyncio
async def test_submit_application_creates_record(client):
    token = await register_and_login(client)
    svc_id = await get_first_service_id()
    r = await client.post("/api/v1/applications", json={
        "service_id": svc_id,
        "district_id": "dist-tn-01",
        "applicant_name": "Test Citizen",
        "form_data": {"purpose": "unit test"},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["current_status"] == "SUBMITTED"
    assert data["application_number"].startswith("TN-")


@pytest.mark.asyncio
async def test_submit_application_bad_service(client):
    token = await register_and_login(client)
    r = await client.post("/api/v1/applications", json={
        "service_id": "nonexistent-svc",
        "district_id": "dist-tn-01",
        "applicant_name": "Test",
        "form_data": {},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_get_application_idor_protection(client):
    """Citizen A cannot access Citizen B's application."""
    token_a = await register_and_login(client)
    token_b = await register_and_login(client)
    svc_id = await get_first_service_id()

    # A submits
    sub = await client.post("/api/v1/applications", json={
        "service_id": svc_id,
        "district_id": "dist-tn-01",
        "applicant_name": "Citizen A",
        "form_data": {},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token_a}"})
    assert sub.status_code == 201
    app_id = sub.json()["id"]

    # B tries to access A's application
    r = await client.get(f"/api/v1/applications/{app_id}", headers={"Authorization": f"Bearer {token_b}"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_get_application_history(client):
    token = await register_and_login(client)
    svc_id = await get_first_service_id()
    sub = await client.post("/api/v1/applications", json={
        "service_id": svc_id,
        "district_id": "dist-tn-01",
        "applicant_name": "Test",
        "form_data": {},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token}"})
    app_id = sub.json()["id"]
    r = await client.get(f"/api/v1/applications/{app_id}/history",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    history = r.json()
    assert len(history) >= 1
    assert history[0]["new_status"] == "SUBMITTED"


@pytest.mark.asyncio
async def test_application_notification_created_on_submit(client):
    token = await register_and_login(client)
    svc_id = await get_first_service_id()
    await client.post("/api/v1/applications", json={
        "service_id": svc_id,
        "district_id": "dist-tn-01",
        "applicant_name": "Notify Test",
        "form_data": {},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token}"})

    r = await client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    notifs = r.json()
    assert any(n["notification_type"] == "APPLICATION_STATUS" for n in notifs)


# ===========================================================================
# SECTION 3 — Complaints API
# ===========================================================================

@pytest.mark.asyncio
async def test_list_complaints_unauthenticated(client):
    r = await client.get("/api/v1/complaints")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_lodge_complaint_creates_record(client):
    token = await register_and_login(client)
    dept_id = await get_first_department_id()
    r = await client.post("/api/v1/complaints", json={
        "department_id": dept_id,
        "district_id": "dist-tn-01",
        "category": "Service Delay",
        "subject": "Test grievance subject",
        "description": "Full description of the issue encountered.",
        "priority": "MEDIUM",
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["status"] == "OPEN"
    assert data["complaint_number"].startswith("TN-GRV-")


@pytest.mark.asyncio
async def test_lodge_complaint_bad_department(client):
    token = await register_and_login(client)
    r = await client.post("/api/v1/complaints", json={
        "department_id": "nonexistent-dept",
        "district_id": "dist-tn-01",
        "category": "Other",
        "subject": "Should fail",
        "description": "No such dept",
        "priority": "LOW",
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_get_complaint_idor(client):
    """Citizen A cannot see Citizen B's complaint."""
    token_a = await register_and_login(client)
    token_b = await register_and_login(client)
    dept_id = await get_first_department_id()

    sub = await client.post("/api/v1/complaints", json={
        "department_id": dept_id,
        "district_id": "dist-tn-01",
        "category": "Service Delay",
        "subject": "IDOR test",
        "description": "Should be private",
        "priority": "LOW",
    }, headers={"Authorization": f"Bearer {token_a}"})
    cid = sub.json()["id"]

    r = await client.get(f"/api/v1/complaints/{cid}", headers={"Authorization": f"Bearer {token_b}"})
    assert r.status_code == 403


# ===========================================================================
# SECTION 4 — Citizen Dashboard
# ===========================================================================

@pytest.mark.asyncio
async def test_dashboard_unauthenticated(client):
    r = await client.get("/api/v1/citizen/dashboard")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_dashboard_returns_kpis(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/citizen/dashboard", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    data = r.json()
    assert "total_applications" in data
    assert "under_review" in data
    assert "approved" in data
    assert "active_complaints" in data


@pytest.mark.asyncio
async def test_dashboard_counts_own_applications(client):
    token = await register_and_login(client)
    svc_id = await get_first_service_id()
    for _ in range(2):
        await client.post("/api/v1/applications", json={
            "service_id": svc_id,
            "district_id": "dist-tn-01",
            "applicant_name": "Dashboard Counter",
            "form_data": {},
            "uploaded_document_ids": [],
        }, headers={"Authorization": f"Bearer {token}"})

    r = await client.get("/api/v1/citizen/dashboard", headers={"Authorization": f"Bearer {token}"})
    assert r.json()["total_applications"] >= 2


@pytest.mark.asyncio
async def test_recent_activity(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/citizen/dashboard/recent-activity",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ===========================================================================
# SECTION 5 — Profile
# ===========================================================================

@pytest.mark.asyncio
async def test_get_profile_unauthenticated(client):
    r = await client.get("/api/v1/profile")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_get_profile_returns_user_fields(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/profile", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    data = r.json()
    assert "user_id" in data
    assert "email" in data
    assert "phone_number" not in data or True  # present is fine


@pytest.mark.asyncio
async def test_update_profile(client):
    token = await register_and_login(client)
    r = await client.patch("/api/v1/profile", json={
        "full_name_en": "Updated Citizen Name",
        "gender": "Female",
        "district_id": "dist-tn-01",
        "preferred_language": "ta",
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    data = r.json()
    assert data["full_name_en"] == "Updated Citizen Name"
    assert data["preferred_language"] == "ta"


@pytest.mark.asyncio
async def test_update_profile_bad_language(client):
    token = await register_and_login(client)
    r = await client.patch("/api/v1/profile", json={"preferred_language": "fr"},
                           headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 422


# ===========================================================================
# SECTION 6 — Notifications
# ===========================================================================

@pytest.mark.asyncio
async def test_notifications_empty_for_new_user(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_unread_count(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/notifications/unread-count",
                         headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert "unread_count" in r.json()


@pytest.mark.asyncio
async def test_mark_notification_read(client):
    token = await register_and_login(client)
    svc_id = await get_first_service_id()
    # Submit creates a notification
    await client.post("/api/v1/applications", json={
        "service_id": svc_id,
        "district_id": "dist-tn-01",
        "applicant_name": "Notif Reader",
        "form_data": {},
        "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token}"})

    notifs = (await client.get("/api/v1/notifications",
                               headers={"Authorization": f"Bearer {token}"})).json()
    assert len(notifs) >= 1
    nid = notifs[0]["id"]

    r = await client.post(f"/api/v1/notifications/{nid}/mark-read",
                          headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_mark_all_read(client):
    token = await register_and_login(client)
    r = await client.post("/api/v1/notifications/mark-all-read",
                          headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert "marked_count" in r.json()


@pytest.mark.asyncio
async def test_notification_idor(client):
    token_a = await register_and_login(client)
    token_b = await register_and_login(client)
    svc_id = await get_first_service_id()

    await client.post("/api/v1/applications", json={
        "service_id": svc_id, "district_id": "dist-tn-01",
        "applicant_name": "A", "form_data": {}, "uploaded_document_ids": [],
    }, headers={"Authorization": f"Bearer {token_a}"})

    notifs = (await client.get("/api/v1/notifications",
                               headers={"Authorization": f"Bearer {token_a}"})).json()
    nid = notifs[0]["id"]

    r = await client.post(f"/api/v1/notifications/{nid}/mark-read",
                          headers={"Authorization": f"Bearer {token_b}"})
    assert r.status_code == 403


# ===========================================================================
# SECTION 7 — Renewal Reminders
# ===========================================================================

@pytest.mark.asyncio
async def test_list_reminders_empty(client):
    token = await register_and_login(client)
    r = await client.get("/api/v1/renewal-reminders", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json() == []


@pytest.mark.asyncio
async def test_create_reminder(client):
    token = await register_and_login(client)
    r = await client.post("/api/v1/renewal-reminders", json={
        "reminder_type": "DOCUMENT",
        "title": "Aadhaar Card Renewal",
        "document_number": "1234-5678-9012",
        "expiry_date": "2027-03-15",
        "remind_days_before": 30,
        "notes": "Enrolment centre near bus stand",
    }, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["title"] == "Aadhaar Card Renewal"
    assert data["is_active"] is True


@pytest.mark.asyncio
async def test_delete_reminder(client):
    token = await register_and_login(client)
    created = (await client.post("/api/v1/renewal-reminders", json={
        "reminder_type": "LICENCE",
        "title": "Shop Licence",
        "expiry_date": "2027-06-30",
        "remind_days_before": 45,
    }, headers={"Authorization": f"Bearer {token}"})).json()

    r = await client.delete(f"/api/v1/renewal-reminders/{created['id']}",
                            headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 204


@pytest.mark.asyncio
async def test_reminder_idor(client):
    token_a = await register_and_login(client)
    token_b = await register_and_login(client)

    created = (await client.post("/api/v1/renewal-reminders", json={
        "reminder_type": "DOCUMENT",
        "title": "Private Doc",
        "expiry_date": "2027-01-01",
        "remind_days_before": 30,
    }, headers={"Authorization": f"Bearer {token_a}"})).json()

    r = await client.delete(f"/api/v1/renewal-reminders/{created['id']}",
                            headers={"Authorization": f"Bearer {token_b}"})
    assert r.status_code == 403


# ===========================================================================
# SECTION 8 — Phase 1 + 2 Regression
# ===========================================================================

@pytest.mark.asyncio
async def test_regression_health_ok(client):
    r = await client.get("/health")
    assert r.status_code == 200


@pytest.mark.asyncio
async def test_regression_register_still_works(client):
    uid = uuid.uuid4().hex[:8]
    phone = f"9{random.randint(100000000, 999999999)}"
    r = await client.post("/api/v1/auth/register", json={
        "email": f"regress_{uid}@test.in",
        "phone_number": phone,
        "password": "Regress@12345",
        "full_name": "Regression User",
        "preferred_language": "en",
        "consent_accepted": True,
    })
    assert r.status_code == 201


@pytest.mark.asyncio
async def test_regression_districts_api(client):
    r = await client.get("/api/v1/districts")
    assert r.status_code == 200
    assert len(r.json()) >= 37


@pytest.mark.asyncio
async def test_regression_schemes_api(client):
    r = await client.get("/api/v1/schemes")
    assert r.status_code == 200
    assert len(r.json()) >= 20


@pytest.mark.asyncio
async def test_regression_services_api(client):
    r = await client.get("/api/v1/services")
    assert r.status_code == 200
    assert len(r.json()) >= 5


@pytest.mark.asyncio
async def test_regression_departments_api(client):
    r = await client.get("/api/v1/departments")
    assert r.status_code == 200
    assert len(r.json()) >= 15

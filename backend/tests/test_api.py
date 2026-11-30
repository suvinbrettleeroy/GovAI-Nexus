"""
GovAI Nexus - Automated Pytest Suite for Python FastAPI REST Endpoints
Validates compliance with Phase 3 Specifications across all 6 portal domains.
"""
import asyncio
import random
import uuid
from datetime import datetime

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _create_user(email: str, password: str = "TestPass@2024!", user_type: str = "citizen"):
    """Insert a user directly into the test DB, bypassing /register rate limits."""
    async def _run():
        from backend.app.database.session import AsyncSessionLocal
        from backend.app.database.models import User
        from backend.app.core.security import hash_password
        from sqlalchemy import select
        async with AsyncSessionLocal() as db:
            if not (await db.execute(select(User).where(User.email == email))).scalar_one_or_none():
                db.add(User(
                    id=str(uuid.uuid4()),
                    email=email,
                    phone_number=f"9{random.randint(100000000, 999999999)}",
                    hashed_password=hash_password(password),
                    user_type=user_type,
                    is_active=True,
                    is_verified=True,
                    preferred_language="en",
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow(),
                ))
                await db.commit()
    loop = asyncio.new_event_loop()
    try:
        loop.run_until_complete(_run())
    finally:
        loop.close()


def _login(email: str, password: str = "TestPass@2024!") -> str:
    resp = client.post("/api/v1/auth/login", json={"username_or_email": email, "password": password})
    assert resp.status_code == 200, f"Login failed for {email}: {resp.text}"
    return resp.json()["access_token"]


@pytest.fixture(autouse=True)
def _reset_limiters():
    from backend.app.core.rate_limiter import login_limiter, register_limiter
    login_limiter._store.clear()
    register_limiter._store.clear()
    yield
    login_limiter._store.clear()
    register_limiter._store.clear()


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------

def test_system_health():
    """Verify system health endpoint returns 200 OK and correct Tamil Nadu configuration."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["state"] == "Tamil Nadu"
    assert "ta" in data["supported_languages"]
    assert "en" in data["supported_languages"]


def test_auth_registration():
    """Verify citizen registration endpoint creates user and returns JWT token."""
    payload = {
        "email": "anandhi.m@tn.gov.in",
        "phone_number": "9842100000",
        "full_name": "M. Anandhi",
        "password": "SecurePassword123!",
        "preferred_language": "ta",
        "consent_accepted": True
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code in [200, 201]
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "CITIZEN" in data["roles"]


def test_auth_login():
    """Verify citizen & officer login authentication."""
    email = "login.test.api@tn.gov.in"
    _create_user(email)
    payload = {
        "username_or_email": email,
        "password": "TestPass@2024!"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user_type"] == "citizen"


def test_list_services():
    """Verify retrieval of government services catalog."""
    response = client.get("/api/v1/services")
    assert response.status_code == 200
    services = response.json()
    assert len(services) >= 1
    assert any("Community Certificate" in s["title_en"] for s in services)


def test_scheme_eligibility():
    """Verify automated AI eligibility engine for Tamil Nadu welfare schemes."""
    payload = {
        "annual_income_inr": 216000,
        "district": "Madurai",
        "community": "BC",
        "gender": "female",
        "age": 35
    }
    response = client.post("/api/v1/schemes/check-eligibility", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "eligible_schemes" in data
    assert len(data["eligible_schemes"]) > 0
    assert any("Kalaignar Magalir Urimai" in s["title_en"] for s in data["eligible_schemes"])


def test_application_submission_and_tracking():
    """Verify citizen can submit a new certificate application."""
    email = "app.submit.test@tn.gov.in"
    _create_user(email)
    token = _login(email)
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "service_id": "srv-01",
        "applicant_name": "M. Anandhi",
        "district_id": "dist-tn-03",
        "form_data": {
            "community": "BC",
            "father_name": "R. Murugan",
            "annual_income": "120000"
        },
        "uploaded_document_ids": ["doc-aadhaar-01", "doc-ration-02"]
    }
    response = client.post("/api/v1/applications", json=payload, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["application_number"].startswith("TN-")
    assert "2026" in data["application_number"]
    assert data["current_status"] == "SUBMITTED"


def test_grievance_complaint_redressal():
    """Verify citizen can lodge a grievance with the CM Helpline integration."""
    email = "grievance.test@tn.gov.in"
    _create_user(email)
    token = _login(email)
    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "department_id": "dept-rev-01",
        "district_id": "dist-tn-03",
        "category": "Service Delay",
        "subject": "Delayed patta transfer for survey 41/2",
        "description": "Patta transfer application submitted 3 weeks ago without field inspection.",
        "priority": "HIGH"
    }
    response = client.post("/api/v1/complaints", json=payload, headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert "TN-GRV-2026" in data["complaint_number"]
    assert data["status"] == "OPEN"


def test_dashboard_analytics_kpis():
    """Verify aggregated dashboard statistics via governance analytics endpoints."""
    # Governance statewide KPIs (public)
    res_gov = client.get("/api/v1/analytics/governance")
    assert res_gov.status_code == 200
    gov_data = res_gov.json()
    assert "kpi_overview" in gov_data
    # Counted from the test database, so assert the shape rather than a volume
    # the old hardcoded engine guaranteed.
    kpi = gov_data["kpi_overview"]
    assert isinstance(kpi["total_applications"], int) and kpi["total_applications"] >= 0
    assert kpi["approved_total"] <= kpi["total_applications"]

    # Applications analytics (public)
    res_app = client.get("/api/v1/analytics/applications")
    assert res_app.status_code == 200
    assert "total_received" in res_app.json()

    # Workload analytics (public) — real assignment counts, not invented
    # taluk pressure figures.
    res_wl = client.get("/api/v1/analytics/workload")
    assert res_wl.status_code == 200
    wl = res_wl.json()
    assert {"assigned_total", "unassigned_total", "distribution"} <= set(wl)
    assert wl["assigned_total"] >= 0 and wl["unassigned_total"] >= 0


def test_ai_citizen_assistant_chat():
    """Verify bilingual RAG knowledge base answers with official citations."""
    email = "ai.chat.test@tn.gov.in"
    _create_user(email)
    token = _login(email)
    headers = {"Authorization": f"Bearer {token}"}

    # Test English
    res_en = client.post("/api/v1/ai/chat", json={"query": "How do I apply for Magalir Urimai Thogai?", "language": "en"}, headers=headers)
    assert res_en.status_code == 200
    assert len(res_en.json()["citations"]) > 0
    assert "₹1,000" in res_en.json()["reply_text"]

    # Test Tamil
    res_ta = client.post("/api/v1/ai/chat", json={"query": "வருமானச் சான்றிதழ் பெற என்ன செய்ய வேண்டும்?", "language": "ta"}, headers=headers)
    assert res_ta.status_code == 200
    assert "வருவாய்" in res_ta.json()["reply_text"]


def test_fraud_alerts_monitoring():
    """Verify fraud and anomaly alert retrieval for supervisory officers."""
    email = "officer.alerts.api@tn.gov.in"
    _create_user(email, user_type="officer")
    token = _login(email)
    headers = {"Authorization": f"Bearer {token}"}

    # Seed at least one fraud alert so list is non-empty
    client.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "APPLICATION",
        "related_entity_id": "app_fraud_api_test",
        "risk_score": 0.92,
        "risk_category": "DUPLICATE_DOCUMENT",
        "evidence_summary": "High-risk pattern flagged by ML anomaly engine"
    }, headers=headers)

    response = client.get("/api/v1/fraud/alerts", headers=headers)
    assert response.status_code == 200
    alerts = response.json()
    assert len(alerts) >= 1
    assert alerts[0]["risk_score"] > 0.7

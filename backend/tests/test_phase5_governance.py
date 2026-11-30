"""
GovAI Nexus - Automated Test Suite for Master Prompt Phase 5
Verifies Governance Analytics, Department/District Intelligence, Public Transparency,
Infrastructure Monitoring, Compliance/DPDP, Reporting Engine, Mobile APIs,
External Integrations, and Multi-Agent Orchestrator.
"""
import asyncio
import random
import uuid
from datetime import datetime

import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.ai_engine.agents.multi_agent_system import multi_agent_orchestrator
from backend.integrations.connectors import integrations_service

client = TestClient(app)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _create_user(email: str, password: str = "TestPass@2024!", user_type: str = "citizen"):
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


def test_health_check_phase5():
    """Verify system health endpoint includes analytics, mobile gateway, and integrations."""
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["analytics_engine"] == "ONLINE"
    assert data["mobile_gateway"] == "ONLINE"
    assert data["integrations_status"] == "ALL_HEALTHY"
    assert data["ai_engine"] == "ONLINE"


# ==============================================================================
# 1. Governance Analytics & Department/District Telemetry
# ==============================================================================

def test_governance_statewide_summary():
    """Verify statewide governance summary returns authorized KPI calculations."""
    res = client.get("/api/v1/analytics/governance")
    assert res.status_code == 200
    data = res.json()
    assert data["state"] == "Tamil Nadu"
    assert "kpi_overview" in data
    kpi = data["kpi_overview"]
    # Figures are counted from this deployment's data, so assert coherence
    # rather than magic numbers from the old hardcoded table.
    assert kpi["total_applications"] >= 0
    assert kpi["approved_total"] + kpi["pending_total"] + kpi["rejected_total"] <= kpi["total_applications"]
    assert 0.0 <= kpi["statewide_sla_compliance"] <= 100.0
    assert 0.0 <= kpi["approval_percentage"] <= 100.0
    assert kpi["total_active_districts"] == 38
    assert kpi["total_active_departments"] >= 1


def test_department_analytics_with_filter():
    """Verify department performance, SLA compliance, and workload index."""
    res = client.get("/api/v1/analytics/departments?department=Revenue")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 1
    revenue_dept = data[0]
    assert "Revenue" in revenue_dept["name_en"]
    # workload_index and ai_recommendation were fabricated and are no longer served.
    assert 0.0 <= revenue_dept["sla_compliance_rate"] <= 100.0
    assert revenue_dept["total_applications"] >= 0
    assert revenue_dept["approved_count"] <= revenue_dept["total_applications"]


def test_district_analytics_tamil_nadu():
    """Verify Tamil Nadu district analytics across 38 administrative districts."""
    res = client.get("/api/v1/analytics/districts")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 38
    district_names = [d["name_en"] for d in data]
    # Official Tamil Nadu spellings as seeded, not the old fabricated variants.
    for expected in ("Madurai", "Chennai", "Coimbatore", "Kanniyakumari"):
        assert expected in district_names
    for row in data:
        assert row["approved_count"] <= row["total_applications"]
        assert 0.0 <= row["approved_rate"] <= 100.0


def test_workload_analytics():
    """Verify taluk-level staffing pressure metrics and recommendations."""
    res = client.get("/api/v1/analytics/workload")
    assert res.status_code == 200
    data = res.json()
    # Workload is now assignment counts per employee, not invented taluk pressure.
    assert "assigned_total" in data and "unassigned_total" in data
    assert data["assigned_total"] >= 0 and data["unassigned_total"] >= 0
    assert isinstance(data["distribution"], list)


# ==============================================================================
# 2. Public Transparency & Separation of Citizen PII
# ==============================================================================

def test_public_projects_monitoring():
    """Verify public government project tracker and budget utilization ratios."""
    res = client.get("/api/v1/public/projects")
    assert res.status_code == 200
    data = res.json()
    assert data["total_projects"] >= 4
    assert data["total_sanctioned_budget_cr"] > 1000.0
    assert "projects" in data
    # Verify zero PII leakage: no citizen phone numbers or passwords
    for p in data["projects"]:
        assert "password" not in p
        assert "phone" not in p
        assert "aadhaar" not in p
        assert "contractor" in p


def test_public_datasets_metadata():
    """Verify open dataset catalog under NDSAP license."""
    res = client.get("/api/v1/public/datasets")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 3
    for ds in data:
        assert "title" in ds
        assert "license" in ds
        assert "records_count" in ds


# ==============================================================================
# 3. Infrastructure & Resource Monitoring
# ==============================================================================

def test_infrastructure_assets_and_alerts():
    """Verify infrastructure operational condition scores and alerts."""
    res = client.get("/api/v1/infrastructure/assets")
    assert res.status_code == 200
    data = res.json()
    assert data["total_assets"] >= 5
    assert data["average_health_score"] > 80.0

    alerts_res = client.get("/api/v1/infrastructure/alerts")
    assert alerts_res.status_code == 200
    alerts_data = alerts_res.json()
    assert alerts_data["active_alerts_count"] >= 1


# ==============================================================================
# 4. Compliance & DPDP Act 2023 Governance
# ==============================================================================

def test_compliance_overview_and_policies():
    """Verify DPDP 2023 explicit citizen consent tracking and statutory policy registry."""
    res = client.get("/api/v1/compliance/overview")
    assert res.status_code == 200
    data = res.json()
    assert data["overall_compliance_score"] >= 95.0
    assert data["telemetry"]["data_erasure_requests_fulfilled"] > 0

    pol_res = client.get("/api/v1/compliance/policies")
    assert pol_res.status_code == 200
    policies = pol_res.json()
    codes = [p["code"] for p in policies]
    assert "DPDP-2023-CONSENT" in codes
    assert "TNRTS-2024-SLA" in codes


# ==============================================================================
# 5. Reporting Engine & Business Intelligence
# ==============================================================================

def test_reporting_engine_generate_and_list():
    """Verify on-demand report generation in PDF and CSV format."""
    payload = {
        "report_type": "DISTRICT_GOVERNANCE",
        "format": "PDF",
        "department": "Revenue & Disaster Management",
        "district": "Madurai",
        "requested_by": "Officer K. Ramanathan"
    }
    gen_res = client.post("/api/v1/reports/generate", json=payload)
    assert gen_res.status_code == 200
    gen_data = gen_res.json()
    assert gen_data["status"] == "SUCCESS"
    assert "report" in gen_data
    report_id = gen_data["report"]["id"]

    # Verify download payload
    dl_res = client.get(f"/api/v1/reports/{report_id}/download")
    assert dl_res.status_code == 200
    dl_data = dl_res.json()
    assert dl_data["report_id"] == report_id
    assert "checksum_sha256" in dl_data


# ==============================================================================
# 6. Mobile Application Dedicated Endpoints
# ==============================================================================

def test_mobile_home_and_services():
    """Verify lightweight mobile JSON payloads for Expo client."""
    email = "citizen.mobile.p5@tn.gov.in"
    _create_user(email)
    token = _login(email)
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/v1/mobile/home?lang=ta", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "greeting" in data
    assert "active_applications" in data
    assert "unread_notifications" in data

    # Device registration for Push Notifications
    device_payload = {
        "device_token": "ExponentPushToken[TN_TEST_TOKEN_12345]",
        "platform": "ANDROID",
        "device_model": "Pixel 8 Pro",
        "app_version": "1.0.0"
    }
    reg_res = client.post("/api/v1/mobile/device/register", json=device_payload, headers=headers)
    assert reg_res.status_code == 200
    assert reg_res.json()["status"] in ["REGISTERED", "UPDATED"]


# ==============================================================================
# 7. External Integrations Connectors
# ==============================================================================

def test_integrations_list_and_ping():
    """Verify connectors for TNeGA e-Sevai, C-DAC SMS, and NIC Email."""
    res = client.get("/api/v1/integrations")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 6
    codes = [i["code"] for i in data]
    for expected in ("EMAIL", "SMS", "PAYMENT", "MAPS"):
        assert expected in codes
    # An adapter without credentials must report NOT_CONFIGURED, never healthy.
    for item in data:
        assert item["status"] in ("OPERATIONAL", "NOT_CONFIGURED")
        assert item["is_configured"] is (item["status"] == "OPERATIONAL")

    test_res = client.post("/api/v1/integrations/email/test")
    assert test_res.status_code == 200
    test_data = test_res.json()
    assert test_data["status"] in ("OPERATIONAL", "NOT_CONFIGURED")


# ==============================================================================
# 8. Extended Multi-Agent System (Phase 5 Agents)
# ==============================================================================

@pytest.mark.asyncio
async def test_multi_agent_governance_insights():
    """Verify Governance Insights Agent execution under safety guardrails."""
    res = await multi_agent_orchestrator.route_and_execute(
        target_agent="GOVERNANCE_INSIGHTS",
        payload={"scope": "Statewide", "language": "en"}
    )
    assert res.status == "SUCCESS"
    assert res.agent_code == "GOVERNANCE_INSIGHTS"
    assert "sla" in res.result["summary"].lower()


@pytest.mark.asyncio
async def test_multi_agent_transparency():
    """Verify Transparency Agent validates zero citizen PII leakage."""
    res = await multi_agent_orchestrator.route_and_execute(
        target_agent="TRANSPARENCY",
        payload={"query": "Show sanctioned budgets"}
    )
    assert res.status == "SUCCESS"
    assert res.result["data_minimization_check"] == "PASSED (Zero citizen PII exposed in public catalog)"

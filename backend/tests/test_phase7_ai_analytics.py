"""
GovAI Nexus – Phase 7 AI & Analytics Centre Test Suite
Tests: AI dashboard KPIs, knowledge RAG, fraud workflow, transparency publications,
AI governance registry, infrastructure health, RBAC, audit logging, secret masking.
"""
import random
import uuid
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select
from datetime import datetime

from backend.app.main import app
from backend.app.database.session import AsyncSessionLocal
from backend.app.database.models import (
    User, Department, AuditLog,
    FraudAlert, KnowledgeDocument, DocumentChunk,
    TransparencyPublication, AIGovernanceEntry,
)
from backend.app.core.rate_limiter import login_limiter, register_limiter


# =============================================================================
# Fixtures
# =============================================================================

@pytest.fixture(autouse=True)
def clear_rate_limiters():
    login_limiter._store.clear()
    register_limiter._store.clear()
    yield
    login_limiter._store.clear()
    register_limiter._store.clear()


@pytest_asyncio.fixture
async def ac():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest_asyncio.fixture
async def db_session():
    async with AsyncSessionLocal() as session:
        yield session


# =============================================================================
# Helpers
# =============================================================================

def _rand_phone():
    return f"9{random.randint(100000000, 999999999)}"


async def _get_first_dept_id() -> str:
    async with AsyncSessionLocal() as db:
        row = (await db.execute(select(Department))).scalars().first()
        return row.id if row else "dept-01"


async def _ensure_user(email: str, password: str, user_type: str) -> None:
    async with AsyncSessionLocal() as db:
        existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if not existing:
            from backend.app.core.security import hash_password
            user = User(
                id=str(uuid.uuid4()),
                email=email,
                phone_number=_rand_phone(),
                hashed_password=hash_password(password),
                user_type=user_type,
                is_active=True,
                is_verified=True,
                preferred_language="en",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            db.add(user)
            await db.commit()


async def _login(ac: AsyncClient, email: str, password: str) -> str:
    r = await ac.post("/api/v1/auth/login", json={"username_or_email": email, "password": password})
    assert r.status_code == 200, f"Login failed for {email}: {r.text}"
    return r.json()["access_token"]


async def _officer_token(ac: AsyncClient) -> str:
    email, pw = "p7_officer@govai.tn.gov.in", "OfficerPass@P7!"
    await _ensure_user(email, pw, "officer")
    return await _login(ac, email, pw)


async def _admin_token(ac: AsyncClient) -> str:
    email, pw = "p7_admin@govai.tn.gov.in", "AdminPass@P7!"
    await _ensure_user(email, pw, "super_admin")
    return await _login(ac, email, pw)


async def _citizen_token(ac: AsyncClient) -> str:
    uid = uuid.uuid4().hex[:8]
    email = f"p7_citizen_{uid}@test.in"
    pw = "CitizenPass@P7!"
    r = await AsyncClient(transport=ASGITransport(app=app), base_url="http://test").post(
        "/api/v1/auth/register",
        json={"email": email, "password": pw, "phone_number": _rand_phone(),
              "full_name": "P7 Citizen", "preferred_language": "en"},
    )
    # Use pre-ensured citizen if register is restricted
    if r.status_code not in (200, 201):
        email2, pw2 = "p7_citizen_fixed@govai.tn.gov.in", "CitizenPass@P7!"
        await _ensure_user(email2, pw2, "citizen")
        return await _login(
            await AsyncClient(transport=ASGITransport(app=app), base_url="http://test").__aenter__(),
            email2, pw2,
        )
    tok = r.json().get("access_token") or r.json().get("token")
    if tok:
        return tok
    # login after register
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac2:
        return await _login(ac2, email, pw)


# Simpler citizen — just ensure + login via existing ac
async def _get_citizen_token(ac: AsyncClient) -> str:
    email, pw = "p7_citizen_fixed@govai.tn.gov.in", "CitizenPass@P7!"
    await _ensure_user(email, pw, "citizen")
    return await _login(ac, email, pw)


# =============================================================================
# Section 1 – AI Analytics Dashboard
# =============================================================================

@pytest.mark.asyncio
async def test_s1_ai_dashboard_kpis_accessible_to_officer(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/analytics/ai-dashboard", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    data = r.json()
    # KPIs are nested under kpi_cards or at top level depending on endpoint version
    kpis = data.get("kpi_cards", data)
    assert "total_applications" in kpis
    assert "total_grievances" in kpis
    assert isinstance(kpis["total_applications"], int)


@pytest.mark.asyncio
async def test_s1_ai_dashboard_kpis_blocked_for_citizen(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.get("/api/v1/analytics/ai-dashboard", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_s1_ai_dashboard_requires_auth(ac):
    r = await ac.get("/api/v1/analytics/ai-dashboard")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_s1_application_trends_returns_list(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/analytics/ai-dashboard/application-trends?days=7", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    data = r.json()
    # returns {"trends": [...], "generated_at": "..."} or a bare list
    trends = data.get("trends", data) if isinstance(data, dict) else data
    assert isinstance(trends, list)


@pytest.mark.asyncio
async def test_s1_scheme_utilization_returns_list(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/analytics/ai-dashboard/scheme-utilization", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_s1_kpis_contain_no_citizen_pii(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/analytics/ai-dashboard", headers={"Authorization": f"Bearer {tok}"})
    body = r.text.lower()
    # Aggregated KPI endpoint must not expose individual citizen identifiers
    assert "aadhaar" not in body
    assert "phone_number" not in body


# =============================================================================
# Section 2 – Knowledge Management & RAG
# =============================================================================

@pytest.mark.asyncio
async def test_s2_list_knowledge_documents_public(ac):
    r = await ac.get("/api/v1/knowledge/documents")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_s2_ingest_document_requires_auth(ac):
    r = await ac.post("/api/v1/knowledge/documents", json={
        "title": "Test GO", "content": "This is test content.", "category": "GO"
    })
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_s2_ingest_document_creates_chunks(ac, db_session):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/knowledge/documents", json={
        "title": "Patta Transfer Process 2026",
        "content": (
            "Revenue patta transfer requires application form 7A. "
            "Submit to Tahsildar. Documents: Encumbrance certificate, NOC, ID proof. "
            "Processing time: 30 working days. Fee: Rs. 500."
        ),
        "category": "Revenue Orders",
        "language": "en",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    data = r.json()
    assert data["status"] == "INGESTION_COMPLETED"
    assert data["chunks_indexed"] >= 1
    doc_id = data["document_id"]

    kd = await db_session.get(KnowledgeDocument, doc_id)
    assert kd is not None
    assert kd.title == "Patta Transfer Process 2026"


@pytest.mark.asyncio
async def test_s2_document_status_endpoint(ac):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/knowledge/documents", json={
        "title": "Birth Certificate Procedure",
        "content": "Birth certificate issued by Municipal Corporation within 21 days. Required: Hospital discharge summary.",
        "category": "Civil Registration",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    doc_id = r.json()["document_id"]
    stat = await ac.get(f"/api/v1/knowledge/documents/{doc_id}/status")
    assert stat.status_code == 200
    s = stat.json()
    assert s["status"] == "INDEXED"
    assert s["total_chunks"] >= 1


@pytest.mark.asyncio
async def test_s2_hybrid_search_returns_hits(ac):
    r = await ac.post("/api/v1/knowledge/search", json={"query": "community certificate", "top_k": 3})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


@pytest.mark.asyncio
async def test_s2_knowledge_stats_endpoint(ac):
    r = await ac.get("/api/v1/knowledge/stats")
    assert r.status_code == 200
    s = r.json()
    assert "db_documents" in s
    assert "in_memory_records" in s


@pytest.mark.asyncio
async def test_s2_rag_evaluation_endpoint(ac):
    r = await ac.get("/api/v1/knowledge/evaluation")
    assert r.status_code == 200
    ev = r.json()
    assert any(k in ev for k in ("precision_at_5", "retrieval_precision", "note", "precision"))


@pytest.mark.asyncio
async def test_s2_document_404_for_nonexistent(ac):
    r = await ac.get("/api/v1/knowledge/documents/nonexistent-doc-id/status")
    assert r.status_code == 404


# =============================================================================
# Section 3 – Fraud Intelligence & Investigation Workflow
# =============================================================================

@pytest.mark.asyncio
async def test_s3_list_fraud_alerts_requires_officer_role(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.get("/api/v1/fraud/alerts", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_s3_create_and_list_fraud_alert(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "APPLICATION",
        "related_entity_id": f"app-p7-{uuid.uuid4().hex[:6]}",
        "risk_score": 0.78,
        "risk_category": "DUPLICATE_SUBMISSION",
        "evidence_summary": "Two applications with same ID submitted from different districts.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert create.status_code == 201
    alert_id = create.json()["id"]

    lst = await ac.get("/api/v1/fraud/alerts", headers={"Authorization": f"Bearer {tok}"})
    assert lst.status_code == 200
    ids = [a["id"] for a in lst.json()]
    assert alert_id in ids


@pytest.mark.asyncio
async def test_s3_fraud_alert_risk_score_clamped(ac):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "USER",
        "related_entity_id": f"usr-p7-{uuid.uuid4().hex[:6]}",
        "risk_score": 1.5,
        "risk_category": "INCOME_DISCREPANCY",
        "evidence_summary": "Declared income vs tax records mismatch.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    assert r.json()["risk_score"] <= 1.0


@pytest.mark.asyncio
async def test_s3_investigate_alert_records_adjudication(ac, db_session):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "APPLICATION",
        "related_entity_id": f"app-inv-{uuid.uuid4().hex[:6]}",
        "risk_score": 0.65,
        "risk_category": "ADDRESS_ANOMALY",
        "evidence_summary": "Mismatch in address fields across documents.",
    }, headers={"Authorization": f"Bearer {tok}"})
    alert_id = create.json()["id"]

    inv = await ac.post(f"/api/v1/fraud/alerts/{alert_id}/investigate", json={
        "status": "UNDER_INVESTIGATION",
        "officer_notes": "Initiating field verification by VAO.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert inv.status_code == 200
    result = inv.json()
    assert result["new_status"] == "UNDER_INVESTIGATION"
    assert "safety_notice" in result

    log = (await db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "FRAUD_ALERT_INVESTIGATED",
            AuditLog.resource_id == alert_id,
        )
    )).scalar_one_or_none()
    assert log is not None


@pytest.mark.asyncio
async def test_s3_investigate_invalid_status_rejected(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "APPLICATION",
        "related_entity_id": f"app-inv2-{uuid.uuid4().hex[:6]}",
        "risk_score": 0.50,
        "risk_category": "LOW_RISK",
        "evidence_summary": "Minor data anomaly.",
    }, headers={"Authorization": f"Bearer {tok}"})
    alert_id = create.json()["id"]
    r = await ac.post(f"/api/v1/fraud/alerts/{alert_id}/investigate", json={
        "status": "AUTO_REJECTED",
        "officer_notes": "Automatically rejected.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 400


@pytest.mark.asyncio
async def test_s3_fraud_summary_endpoint(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/fraud/summary", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    s = r.json()
    assert "total_alerts" in s
    assert "safety_notice" in s


@pytest.mark.asyncio
async def test_s3_get_fraud_alert_404(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/fraud/alerts/nonexistent-id", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_s3_fraud_alert_body_contains_safety_notice(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/fraud/alerts", json={
        "related_entity_type": "APPLICATION",
        "related_entity_id": f"app-safe-{uuid.uuid4().hex[:6]}",
        "risk_score": 0.80,
        "risk_category": "HIGH_RISK",
        "evidence_summary": "Safety notice test.",
    }, headers={"Authorization": f"Bearer {tok}"})
    alert_id = create.json()["id"]

    inv = await ac.post(f"/api/v1/fraud/alerts/{alert_id}/investigate", json={
        "status": "UNDER_INVESTIGATION", "officer_notes": "Checking."
    }, headers={"Authorization": f"Bearer {tok}"})
    assert "safety_notice" in inv.json()
    assert "statistical" in inv.json()["safety_notice"].lower()


# =============================================================================
# Section 4 – Transparency Publication Workflow
# =============================================================================

@pytest.mark.asyncio
async def test_s4_public_list_shows_only_published(ac):
    r = await ac.get("/api/v1/transparency/publications")
    assert r.status_code == 200
    for p in r.json():
        assert p["workflow_status"] == "PUBLISHED"


@pytest.mark.asyncio
async def test_s4_create_draft_publication(ac):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/transparency/publications", json={
        "title": "Q3 2026 Service Statistics",
        "publication_type": "SERVICE_STATS",
        "source_authority": "Tamil Nadu e-Governance Agency",
        "summary": "Quarterly summary of digital service delivery across 38 districts.",
        "data_period_start": "2026-07-01",
        "data_period_end": "2026-09-30",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    assert r.json()["workflow_status"] == "DRAFT"


@pytest.mark.asyncio
async def test_s4_workflow_valid_transition(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/transparency/publications", json={
        "title": "Scheme Utilization Report 2026",
        "publication_type": "SCHEME_UTILIZATION",
        "source_authority": "Dept of Social Welfare",
        "summary": "Annual utilization of welfare schemes.",
    }, headers={"Authorization": f"Bearer {tok}"})
    pub_id = create.json()["id"]
    adv = await ac.patch(f"/api/v1/transparency/publications/{pub_id}/advance", json={
        "new_status": "VALIDATION",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert adv.status_code == 200
    assert adv.json()["workflow_status"] == "VALIDATION"


@pytest.mark.asyncio
async def test_s4_invalid_transition_rejected(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/transparency/publications", json={
        "title": "Test Invalid Transition",
        "publication_type": "SERVICE_STATS",
        "source_authority": "Test Authority",
        "summary": "Testing invalid workflow transition.",
    }, headers={"Authorization": f"Bearer {tok}"})
    pub_id = create.json()["id"]
    r = await ac.patch(f"/api/v1/transparency/publications/{pub_id}/advance", json={
        "new_status": "PUBLISHED",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 400


@pytest.mark.asyncio
async def test_s4_full_workflow_to_published(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/transparency/publications", json={
        "title": f"Full Pipeline Test {uuid.uuid4().hex[:6]}",
        "publication_type": "DEPT_PERFORMANCE",
        "source_authority": "Tamil Nadu Revenue Dept",
        "summary": "End-to-end workflow test publication.",
    }, headers={"Authorization": f"Bearer {tok}"})
    pub_id = create.json()["id"]

    for step in ["VALIDATION", "PRIVACY_REVIEW", "DEPT_APPROVAL", "PUBLISHED"]:
        r = await ac.patch(f"/api/v1/transparency/publications/{pub_id}/advance", json={
            "new_status": step, "review_notes": f"Approved at {step} stage"
        }, headers={"Authorization": f"Bearer {tok}"})
        assert r.status_code == 200, f"Failed at {step}: {r.text}"

    public = await ac.get("/api/v1/transparency/publications")
    ids = [p["id"] for p in public.json()]
    assert pub_id in ids


@pytest.mark.asyncio
async def test_s4_draft_publication_not_visible_publicly(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/transparency/publications", json={
        "title": "Secret Draft Publication",
        "publication_type": "SERVICE_STATS",
        "source_authority": "Test",
        "summary": "Should not be publicly visible.",
    }, headers={"Authorization": f"Bearer {tok}"})
    pub_id = create.json()["id"]
    r = await ac.get(f"/api/v1/transparency/publications/{pub_id}")
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_s4_pipeline_view_requires_staff_role(ac):
    r = await ac.get("/api/v1/transparency/publications/pipeline")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_s4_workflow_audit_logged(ac, db_session):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/transparency/publications", json={
        "title": "Audit Log Test Publication",
        "publication_type": "SERVICE_STATS",
        "source_authority": "Test Authority",
        "summary": "Audit log test for transparency publications.",
    }, headers={"Authorization": f"Bearer {tok}"})
    pub_id = create.json()["id"]

    await ac.patch(f"/api/v1/transparency/publications/{pub_id}/advance", json={
        "new_status": "VALIDATION",
    }, headers={"Authorization": f"Bearer {tok}"})

    log = (await db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "TRANSPARENCY_PUBLICATION_VALIDATION",
            AuditLog.resource_id == pub_id,
        )
    )).scalar_one_or_none()
    assert log is not None


# =============================================================================
# Section 5 – AI Governance Registry
# =============================================================================

@pytest.mark.asyncio
async def test_s5_list_governance_entries_requires_auth(ac):
    r = await ac.get("/api/v1/governance/ai-registry")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_s5_create_governance_entry(ac):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/governance/ai-registry", json={
        "system_name": f"GovAI-RAG-Phase7-{uuid.uuid4().hex[:6]}",
        "purpose": "Hybrid RAG-based knowledge retrieval for citizen queries",
        "business_owner": "Tamil Nadu e-Governance Agency",
        "technical_owner": "GovAI Nexus Platform Team",
        "ai_provider": "BAAI / Google Gemini",
        "model_name": "bge-m3 + gemini-1.5-flash",
        "model_version": "2026.11",
        "human_oversight_required": True,
        "risk_classification": "MEDIUM",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    assert r.json()["approval_status"] == "PENDING_REVIEW"


@pytest.mark.asyncio
async def test_s5_duplicate_system_name_rejected(ac):
    tok = await _officer_token(ac)
    name = f"UniqueSystem-{uuid.uuid4().hex[:8]}"
    payload = {
        "system_name": name, "purpose": "Test",
        "business_owner": "Test Dept", "technical_owner": "Tech Team",
        "ai_provider": "Internal", "model_name": "test-model", "model_version": "1.0",
    }
    r1 = await ac.post("/api/v1/governance/ai-registry", json=payload,
                       headers={"Authorization": f"Bearer {tok}"})
    assert r1.status_code == 201
    r2 = await ac.post("/api/v1/governance/ai-registry", json=payload,
                       headers={"Authorization": f"Bearer {tok}"})
    assert r2.status_code == 409


@pytest.mark.asyncio
async def test_s5_approved_status_requires_evaluation_results(ac):
    tok = await _admin_token(ac)
    create = await ac.post("/api/v1/governance/ai-registry", json={
        "system_name": f"NoEvalSystem-{uuid.uuid4().hex[:6]}",
        "purpose": "Test system without evaluation results",
        "business_owner": "Test Dept", "technical_owner": "Tech Team",
        "ai_provider": "Internal", "model_name": "test-model", "model_version": "1.0",
    }, headers={"Authorization": f"Bearer {tok}"})
    entry_id = create.json()["id"]
    r = await ac.patch(f"/api/v1/governance/ai-registry/{entry_id}", json={
        "approval_status": "APPROVED",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 400


@pytest.mark.asyncio
async def test_s5_approved_with_evaluation_results_succeeds(ac):
    tok = await _admin_token(ac)
    create = await ac.post("/api/v1/governance/ai-registry", json={
        "system_name": f"EvaluatedSystem-{uuid.uuid4().hex[:6]}",
        "purpose": "Tested AI system with evaluation evidence",
        "business_owner": "Tamil Nadu Revenue Dept", "technical_owner": "AI Team",
        "ai_provider": "Google", "model_name": "gemini-1.5-flash", "model_version": "2026.11",
        "evaluation_results": {"precision": 0.87, "recall": 0.82, "faithfulness": 0.91},
    }, headers={"Authorization": f"Bearer {tok}"})
    entry_id = create.json()["id"]
    r = await ac.patch(f"/api/v1/governance/ai-registry/{entry_id}", json={
        "approval_status": "APPROVED",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    assert r.json()["approval_status"] == "APPROVED"


@pytest.mark.asyncio
async def test_s5_get_governance_entry_by_id(ac):
    tok = await _officer_token(ac)
    create = await ac.post("/api/v1/governance/ai-registry", json={
        "system_name": f"GetByID-{uuid.uuid4().hex[:6]}",
        "purpose": "Test get by ID", "business_owner": "Test", "technical_owner": "Test",
        "ai_provider": "Internal", "model_name": "test-model", "model_version": "1.0",
    }, headers={"Authorization": f"Bearer {tok}"})
    entry_id = create.json()["id"]
    r = await ac.get(f"/api/v1/governance/ai-registry/{entry_id}",
                     headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    assert r.json()["id"] == entry_id


@pytest.mark.asyncio
async def test_s5_get_nonexistent_entry_404(ac):
    tok = await _officer_token(ac)
    r = await ac.get("/api/v1/governance/ai-registry/nonexistent-id",
                     headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_s5_citizen_cannot_access_governance_registry(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.get("/api/v1/governance/ai-registry", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


# =============================================================================
# Section 6 – Infrastructure Health
# =============================================================================

@pytest.mark.asyncio
async def test_s6_health_requires_auth(ac):
    r = await ac.get("/api/v1/infrastructure/health")
    assert r.status_code in (401, 403)


@pytest.mark.asyncio
async def test_s6_health_blocked_for_citizen(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.get("/api/v1/infrastructure/health", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_s6_health_accessible_to_admin(ac):
    tok = await _admin_token(ac)
    r = await ac.get("/api/v1/infrastructure/health", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    data = r.json()
    assert "overall_status" in data
    assert "components" in data
    assert len(data["components"]) >= 5


@pytest.mark.asyncio
async def test_s6_health_fastapi_always_operational(ac):
    tok = await _admin_token(ac)
    r = await ac.get("/api/v1/infrastructure/health", headers={"Authorization": f"Bearer {tok}"})
    components = {c["component"]: c for c in r.json()["components"]}
    assert components["FastAPI Backend"]["status"] == "Operational"


@pytest.mark.asyncio
async def test_s6_health_sqlite_operational(ac):
    tok = await _admin_token(ac)
    r = await ac.get("/api/v1/infrastructure/health", headers={"Authorization": f"Bearer {tok}"})
    components = {c["component"]: c for c in r.json()["components"]}
    assert components["SQLite Database"]["status"] == "Operational"


@pytest.mark.asyncio
async def test_s6_health_no_secrets_in_response(ac):
    tok = await _admin_token(ac)
    r = await ac.get("/api/v1/infrastructure/health", headers={"Authorization": f"Bearer {tok}"})
    body = r.text
    assert "GEMINI_API_KEY" not in body
    assert "SECRET_KEY" not in body
    assert "password" not in body.lower()


# =============================================================================
# Section 7 – Security & RBAC Hardening
# =============================================================================

@pytest.mark.asyncio
async def test_s7_analytics_endpoints_require_auth(ac):
    for path in [
        "/api/v1/analytics/ai-dashboard",
        "/api/v1/analytics/ai-dashboard/application-trends",
        "/api/v1/analytics/ai-dashboard/scheme-utilization",
    ]:
        r = await ac.get(path)
        assert r.status_code in (401, 403), f"Path {path} should require auth"


@pytest.mark.asyncio
async def test_s7_fraud_endpoints_require_auth(ac):
    for path in ["/api/v1/fraud/alerts", "/api/v1/fraud/summary"]:
        r = await ac.get(path)
        assert r.status_code in (401, 403), f"Path {path} should require auth"


@pytest.mark.asyncio
async def test_s7_citizen_cannot_access_fraud_endpoints(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.get("/api/v1/fraud/alerts", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_s7_publication_workflow_advance_requires_staff(ac):
    tok = await _get_citizen_token(ac)
    r = await ac.patch("/api/v1/transparency/publications/any-id/advance", json={
        "new_status": "PUBLISHED"
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 403


# =============================================================================
# Section 8 – Audit Logging
# =============================================================================

@pytest.mark.asyncio
async def test_s8_knowledge_ingest_creates_audit_log(ac, db_session):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/knowledge/documents", json={
        "title": "Audit Test Document",
        "content": "Testing audit log creation during document ingestion.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    doc_id = r.json()["document_id"]
    log = (await db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "KNOWLEDGE_DOCUMENT_CREATED",
            AuditLog.resource_id == doc_id,
        )
    )).scalar_one_or_none()
    assert log is not None


@pytest.mark.asyncio
async def test_s8_governance_entry_creation_audited(ac, db_session):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/governance/ai-registry", json={
        "system_name": f"AuditTest-{uuid.uuid4().hex[:6]}",
        "purpose": "Audit log test", "business_owner": "Test", "technical_owner": "Test",
        "ai_provider": "Internal", "model_name": "test-model", "model_version": "1.0",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    entry_id = r.json()["id"]
    log = (await db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "AI_GOVERNANCE_ENTRY_CREATED",
            AuditLog.resource_id == entry_id,
        )
    )).scalar_one_or_none()
    assert log is not None


@pytest.mark.asyncio
async def test_s8_transparency_creation_audited(ac, db_session):
    tok = await _officer_token(ac)
    r = await ac.post("/api/v1/transparency/publications", json={
        "title": "Audit Transparency Test",
        "publication_type": "SERVICE_STATS",
        "source_authority": "Test Authority",
        "summary": "Audit log test for transparency publications.",
    }, headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 201
    pub_id = r.json()["id"]
    log = (await db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "TRANSPARENCY_PUBLICATION_CREATED",
            AuditLog.resource_id == pub_id,
        )
    )).scalar_one_or_none()
    assert log is not None


# =============================================================================
# Section 9 – Migration & DB Compatibility
# =============================================================================

@pytest.mark.asyncio
async def test_s9_transparency_publications_table_exists(db_session):
    from sqlalchemy import text
    r = await db_session.execute(
        text("SELECT name FROM sqlite_master WHERE type='table' AND name='transparency_publications'")
    )
    assert r.fetchone() is not None


@pytest.mark.asyncio
async def test_s9_ai_governance_entries_table_exists(db_session):
    from sqlalchemy import text
    r = await db_session.execute(
        text("SELECT name FROM sqlite_master WHERE type='table' AND name='ai_governance_entries'")
    )
    assert r.fetchone() is not None


@pytest.mark.asyncio
async def test_s9_existing_tables_not_dropped(db_session):
    from sqlalchemy import text
    for table in ["users", "service_applications", "complaints", "knowledge_documents", "fraud_alerts"]:
        r = await db_session.execute(
            text(f"SELECT name FROM sqlite_master WHERE type='table' AND name='{table}'")
        )
        assert r.fetchone() is not None, f"Table {table} missing after Phase 7 migration"


@pytest.mark.asyncio
async def test_s9_no_data_loss_in_services(ac):
    r = await ac.get("/api/v1/services")
    assert r.status_code == 200
    assert len(r.json()) > 0

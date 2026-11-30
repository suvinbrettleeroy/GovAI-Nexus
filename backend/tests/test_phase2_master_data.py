"""
Phase 2 Master Data Tests
Tests: models existence, seed idempotency, CRUD endpoints, RBAC, regression
"""
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

from backend.app.main import app
from backend.app.database.session import AsyncSessionLocal
from backend.app.database.models import (
    State, District, Department, ServiceCategory,
    GovernmentOffice, GovernmentService, GovernmentScheme,
    DocumentMaster, LicenceMaster,
)
from sqlalchemy import select, func


# ---------------------------------------------------------------------------
# Rate limiter isolation (same as Phase 1C)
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
# SECTION 1 — Model Existence
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_state_model_exists():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(State))
        count = result.scalar()
        assert count >= 1, "Tamil Nadu state record should exist"


@pytest.mark.asyncio
async def test_districts_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(District))
        count = result.scalar()
        assert count >= 37, f"Expected 37+ districts, got {count}"


@pytest.mark.asyncio
async def test_departments_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(Department))
        count = result.scalar()
        assert count >= 15, f"Expected 15+ departments, got {count}"


@pytest.mark.asyncio
async def test_service_categories_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(ServiceCategory))
        count = result.scalar()
        assert count >= 8


@pytest.mark.asyncio
async def test_services_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(GovernmentService))
        count = result.scalar()
        assert count >= 9, f"Expected 9+ services, got {count}"


@pytest.mark.asyncio
async def test_schemes_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(GovernmentScheme))
        count = result.scalar()
        assert count >= 24, f"Expected 24+ schemes, got {count}"


@pytest.mark.asyncio
async def test_documents_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(DocumentMaster))
        count = result.scalar()
        assert count >= 10, f"Expected 10+ document master records, got {count}"


@pytest.mark.asyncio
async def test_licences_seeded():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(LicenceMaster))
        count = result.scalar()
        assert count >= 4, f"Expected 4+ licence master records, got {count}"


# ---------------------------------------------------------------------------
# SECTION 2 — Seed Idempotency
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_seed_idempotency_departments():
    """Running seed twice should not duplicate departments."""
    from backend.app.database.seed_master_data import seed_departments

    async with AsyncSessionLocal() as session:
        async with session.begin():
            await seed_departments(session)

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(Department))
        count_after = result.scalar()

    async with AsyncSessionLocal() as session:
        async with session.begin():
            await seed_departments(session)

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(Department))
        count_twice = result.scalar()

    assert count_after == count_twice, "Seed idempotency failed: department count changed on re-run"


@pytest.mark.asyncio
async def test_seed_idempotency_schemes():
    """Running scheme seed twice should not duplicate schemes."""
    from backend.app.database.seed_master_data import seed_schemes

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(GovernmentScheme))
        before = result.scalar()

    async with AsyncSessionLocal() as session:
        async with session.begin():
            await seed_schemes(session)

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count()).select_from(GovernmentScheme))
        after = result.scalar()

    assert after == before, "Scheme seed idempotency failed: count changed on re-run"


# ---------------------------------------------------------------------------
# SECTION 3 — API Endpoints
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_list_services_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/services")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 9
    for svc in data:
        assert "id" in svc
        assert "title_en" in svc
        assert "department_name" in svc


@pytest.mark.asyncio
async def test_get_service_detail(client: AsyncClient):
    res = await client.get("/api/v1/services/srv-01")
    assert res.status_code == 200
    svc = res.json()
    assert svc["id"] == "srv-01"
    assert svc["title_en"] == "Community Certificate (Caste Certificate)"
    assert svc["verification_status"] == "VERIFIED"
    assert svc["application_url"] is not None


@pytest.mark.asyncio
async def test_get_service_not_found(client: AsyncClient):
    res = await client.get("/api/v1/services/nonexistent-id")
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_list_schemes_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/schemes")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 24
    for sch in data:
        assert "id" in sch
        assert "title_en" in sch
        assert "classification" in sch


@pytest.mark.asyncio
async def test_list_schemes_filter_classification(client: AsyncClient):
    res = await client.get("/api/v1/schemes?classification=STATE")
    assert res.status_code == 200
    data = res.json()
    for sch in data:
        assert sch["classification"] == "STATE"


@pytest.mark.asyncio
async def test_get_scheme_detail(client: AsyncClient):
    res = await client.get("/api/v1/schemes/sch-tn-01")
    assert res.status_code == 200
    sch = res.json()
    assert sch["id"] == "sch-tn-01"
    assert "KMUT" in sch["title_en"] or "Kalaignar" in sch["title_en"]
    assert sch["verification_status"] == "VERIFIED"


@pytest.mark.asyncio
async def test_get_scheme_not_found(client: AsyncClient):
    res = await client.get("/api/v1/schemes/nonexistent-sch")
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_list_districts_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/districts")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 37
    ids = [d["id"] for d in data]
    assert "dist-tn-01" in ids  # Chennai


@pytest.mark.asyncio
async def test_list_departments_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/departments")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 15


@pytest.mark.asyncio
async def test_list_service_categories_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/service-categories")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 8
    codes = [c["code"] for c in data]
    assert "CERTIFICATES" in codes


@pytest.mark.asyncio
async def test_list_documents_catalogue_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/documents-catalogue")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 10
    ids = [d["id"] for d in data]
    assert "doc-id-01" in ids  # Aadhaar


@pytest.mark.asyncio
async def test_get_document_catalogue_detail(client: AsyncClient):
    res = await client.get("/api/v1/documents-catalogue/doc-id-01")
    assert res.status_code == 200
    doc = res.json()
    assert doc["code"] == "DOC_AADHAAR"
    assert doc["verification_status"] == "VERIFIED"
    assert doc["validity_years"] == -1  # Lifetime


@pytest.mark.asyncio
async def test_list_licences_catalogue_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/licences-catalogue")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 4
    ids = [l["id"] for l in data]
    assert "lic-01" in ids
    assert "lic-03" in ids


@pytest.mark.asyncio
async def test_get_licence_catalogue_detail(client: AsyncClient):
    res = await client.get("/api/v1/licences-catalogue/lic-03")
    assert res.status_code == 200
    lic = res.json()
    assert lic["code"] == "LIC_UDYAM"
    assert lic["licence_type"] == "REGISTRATION"
    assert "Free" in (lic["application_fee_description"] or "")


@pytest.mark.asyncio
async def test_list_offices_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/offices")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 3


# ---------------------------------------------------------------------------
# SECTION 4 — Eligibility Check (DB-driven)
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_eligibility_check_female_low_income(client: AsyncClient):
    res = await client.post("/api/v1/schemes/check-eligibility", json={
        "age": 35,
        "annual_income_inr": 150000,
        "gender": "Female",
        "community": "BC",
        "district": "Chennai",
    })
    assert res.status_code == 200
    data = res.json()
    scheme_ids = [s["scheme_id"] for s in data["eligible_schemes"]]
    assert "sch-tn-01" in scheme_ids  # KMUT qualifies


@pytest.mark.asyncio
async def test_eligibility_check_male_no_kmut(client: AsyncClient):
    res = await client.post("/api/v1/schemes/check-eligibility", json={
        "age": 40,
        "annual_income_inr": 100000,
        "gender": "Male",
        "community": "BC",
        "district": "Madurai",
    })
    assert res.status_code == 200
    data = res.json()
    scheme_ids = [s["scheme_id"] for s in data["eligible_schemes"]]
    assert "sch-tn-01" not in scheme_ids  # KMUT is female-only


# ---------------------------------------------------------------------------
# SECTION 5 — Data Quality Assertions
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_all_seeded_services_have_verification_status():
    async with AsyncSessionLocal() as session:
        stmt = select(GovernmentService).where(GovernmentService.verification_status == None)
        result = (await session.execute(stmt)).scalars().all()
        assert len(result) == 0, "Some services are missing verification_status"


@pytest.mark.asyncio
async def test_all_seeded_schemes_have_source_authority():
    """All seeded government schemes (id prefix 'sch-tn-') must have source_authority set."""
    async with AsyncSessionLocal() as session:
        from sqlalchemy import func
        stmt = select(GovernmentScheme).where(
            GovernmentScheme.source_authority == None,
            GovernmentScheme.id.like("sch-tn-%"),
        )
        result = (await session.execute(stmt)).scalars().all()
        assert len(result) == 0, f"Seeded schemes missing source_authority: {[s.id for s in result]}"


@pytest.mark.asyncio
async def test_verified_services_have_application_url():
    async with AsyncSessionLocal() as session:
        stmt = select(GovernmentService).where(
            GovernmentService.verification_status == "VERIFIED",
            GovernmentService.application_url == None,
        )
        result = (await session.execute(stmt)).scalars().all()
        assert len(result) == 0, "VERIFIED services should have application_url"


@pytest.mark.asyncio
async def test_verified_schemes_have_last_verified_date():
    async with AsyncSessionLocal() as session:
        stmt = select(GovernmentScheme).where(
            GovernmentScheme.verification_status == "VERIFIED",
            GovernmentScheme.last_verified_date == None,
        )
        result = (await session.execute(stmt)).scalars().all()
        assert len(result) == 0, "VERIFIED schemes should have last_verified_date"


@pytest.mark.asyncio
async def test_no_duplicate_department_codes():
    async with AsyncSessionLocal() as session:
        stmt = select(Department.code, func.count(Department.id)).group_by(Department.code)
        result = (await session.execute(stmt)).all()
        for code, count in result:
            assert count == 1, f"Duplicate department code: {code}"


@pytest.mark.asyncio
async def test_no_duplicate_district_ids():
    async with AsyncSessionLocal() as session:
        stmt = select(District.id, func.count(District.id)).group_by(District.id)
        result = (await session.execute(stmt)).all()
        for did, count in result:
            assert count == 1, f"Duplicate district id: {did}"


# ---------------------------------------------------------------------------
# SECTION 6 — Regression: Phase 1A/1B/1C endpoints still work
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_regression_health_check(client: AsyncClient):
    res = await client.get("/health")
    assert res.status_code == 200


@pytest.mark.asyncio
async def test_regression_register_still_works(client: AsyncClient):
    import uuid, random
    unique = uuid.uuid4().hex[:6]
    phone = f"9{random.randint(100000000, 999999999)}"  # 10-digit, starts with 9
    res = await client.post("/api/v1/auth/register", json={
        "email": f"p2test_{unique}@test.com",
        "phone_number": phone,
        "password": "Password123!",
        "full_name": "Phase2 Test User",
        "preferred_language": "en",
        "consent_accepted": True,
    })
    assert res.status_code in (200, 201)


@pytest.mark.asyncio
async def test_regression_services_still_return_data(client: AsyncClient):
    res = await client.get("/api/v1/services")
    assert res.status_code == 200
    assert len(res.json()) >= 9

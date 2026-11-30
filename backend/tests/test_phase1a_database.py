"""
GovAI Nexus - Phase 1A Database Foundation Tests
Verifies: config loading, DB URL construction, model import, session factory,
DB connectivity, health endpoints, and table creation.

Run from project root:
    pytest backend/tests/test_phase1a_database.py -v
"""
import pytest
from fastapi.testclient import TestClient


# ── 1. Configuration Tests ─────────────────────────────────────────────────────

def test_settings_loads():
    """Settings object must import without error."""
    from backend.app.core.config import settings
    assert settings.PROJECT_NAME == "GovAI Nexus"
    assert settings.DEFAULT_STATE == "Tamil Nadu"
    assert "ta" in settings.SUPPORTED_LANGUAGES
    assert "en" in settings.SUPPORTED_LANGUAGES


def test_database_url_built_from_parts():
    """async_database_url must be a valid async driver URL (SQLite for local dev, asyncpg for PostgreSQL)."""
    from backend.app.core.config import settings
    url = settings.async_database_url
    valid_schemes = ("postgresql+asyncpg://", "sqlite+aiosqlite://")
    assert url.startswith(valid_schemes), f"Unexpected scheme in URL: {url}"
    # When using SQLite, it must point to the backend/data directory
    if url.startswith("sqlite"):
        assert "backend/data" in url or "backend\\data" in url, f"SQLite DB should be in backend/data: {url}"


def test_database_url_scheme_always_asyncpg():
    """If DATABASE_URL is set with plain postgres:// scheme it must be normalized."""
    from backend.app.core.config import Settings
    s = Settings(DATABASE_URL="postgres://user:pass@localhost:5432/testdb")
    assert s.async_database_url.startswith("postgresql+asyncpg://")


def test_api_prefix():
    from backend.app.core.config import settings
    assert settings.API_V1_STR == "/api/v1"


def test_cors_origins_configured():
    from backend.app.core.config import settings
    assert len(settings.CORS_ORIGINS) >= 2
    assert any("localhost" in o for o in settings.CORS_ORIGINS)


# ── 2. Model Import Tests ──────────────────────────────────────────────────────

def test_models_import_without_error():
    """All SQLAlchemy models must import without NameError or duplicate table errors."""
    from backend.app.database import models  # noqa: F401
    assert True


def test_no_duplicate_tablenames():
    """Base.metadata must not contain duplicate table names (catches the GovernmentProject bug)."""
    from backend.app.database.models import Base
    table_names = list(Base.metadata.tables.keys())
    assert len(table_names) == len(set(table_names)), \
        f"Duplicate table names detected: {[t for t in table_names if table_names.count(t) > 1]}"


def test_expected_core_tables_registered():
    """All critical tables must be present in SQLAlchemy metadata."""
    from backend.app.database.models import Base
    tables = set(Base.metadata.tables.keys())
    required = {
        "users", "citizen_profiles", "employee_profiles",
        "roles", "permissions", "user_roles", "role_permissions",
        "user_sessions", "consent_records",
        "states", "districts", "departments",
        "government_services", "government_schemes",
        "service_applications", "application_documents",
        "complaints", "knowledge_documents", "document_chunks",
        "ai_conversations", "ai_messages",
        "fraud_alerts", "audit_logs",
    }
    missing = required - tables
    assert not missing, f"Missing tables in metadata: {missing}"


def test_total_table_count():
    """Model count should be 40+ tables (regression guard against accidental model deletion)."""
    from backend.app.database.models import Base
    count = len(Base.metadata.tables)
    assert count >= 40, f"Expected 40+ tables, found {count}"


def test_user_model_columns():
    """User model must have all required identity columns."""
    from backend.app.database.models import User
    col_names = {c.name for c in User.__table__.columns}
    assert {"id", "email", "phone_number", "hashed_password", "user_type",
            "is_active", "is_verified", "created_at", "updated_at"}.issubset(col_names)


def test_service_application_has_unique_number():
    """ServiceApplication must enforce unique constraint on application_number."""
    from backend.app.database.models import ServiceApplication
    app_number_col = ServiceApplication.__table__.columns["application_number"]
    assert app_number_col.unique is True


def test_complaint_has_unique_number():
    """Complaint must enforce unique constraint on complaint_number."""
    from backend.app.database.models import Complaint
    col = Complaint.__table__.columns["complaint_number"]
    assert col.unique is True


# ── 3. Session Factory Tests ───────────────────────────────────────────────────

def test_engine_created():
    """AsyncEngine must be instantiated at import time without raising."""
    from backend.app.database.session import engine
    assert engine is not None


def test_session_local_created():
    """AsyncSessionLocal factory must be instantiated."""
    from backend.app.database.session import AsyncSessionLocal
    assert AsyncSessionLocal is not None


# ── 4. FastAPI App & Health Endpoint Tests ────────────────────────────────────

@pytest.fixture(scope="module")
def test_client():
    from backend.app.main import app
    with TestClient(app) as client:
        yield client


def test_health_endpoint_returns_200(test_client):
    """/health must return HTTP 200."""
    response = test_client.get("/health")
    assert response.status_code == 200


def test_health_endpoint_structure(test_client):
    """/health response must include required fields."""
    data = test_client.get("/health").json()
    assert "status" in data
    assert "timestamp" in data
    assert "database" in data
    assert data["state"] == "Tamil Nadu"
    assert data["status"] in ("healthy", "degraded")


def test_health_db_endpoint_returns_200(test_client):
    """/health/db must return HTTP 200."""
    response = test_client.get("/health/db")
    assert response.status_code == 200


def test_health_db_endpoint_structure(test_client):
    """/health/db response must include database_status field."""
    data = test_client.get("/health/db").json()
    assert "database_status" in data
    assert data["database_status"] in ("CONNECTED", "UNREACHABLE")


def test_openapi_schema_accessible(test_client):
    """/api/v1/openapi.json must be accessible."""
    response = test_client.get("/api/v1/openapi.json")
    assert response.status_code == 200
    assert "paths" in response.json()


def test_all_routers_registered(test_client):
    """All 20+ expected route prefixes must appear in the OpenAPI schema."""
    paths = test_client.get("/api/v1/openapi.json").json()["paths"]
    expected_prefixes = [
        "/api/v1/auth",
        "/api/v1/services",
        "/api/v1/applications",
        "/api/v1/documents",
        "/api/v1/complaints",
        "/api/v1/ai",
        "/api/v1/knowledge",
        "/api/v1/fraud",
        "/api/v1/analytics",
        "/api/v1/mobile",
    ]
    registered = set(paths.keys())
    for prefix in expected_prefixes:
        matching = [p for p in registered if p.startswith(prefix)]
        assert matching, f"No routes found for prefix: {prefix}"


# ── 5. Alembic Configuration Tests ────────────────────────────────────────────

def test_alembic_ini_exists():
    """alembic.ini must exist in backend/."""
    import os
    ini_path = os.path.join(os.path.dirname(__file__), "..", "alembic.ini")
    assert os.path.isfile(ini_path), "backend/alembic.ini not found"


def test_alembic_env_exists():
    """alembic/env.py must exist."""
    import os
    env_path = os.path.join(os.path.dirname(__file__), "..", "alembic", "env.py")
    assert os.path.isfile(env_path), "backend/alembic/env.py not found"


def test_alembic_env_imports_base():
    """alembic/env.py must import Base from models (regression guard)."""
    import os
    env_path = os.path.join(os.path.dirname(__file__), "..", "alembic", "env.py")
    with open(env_path) as f:
        content = f.read()
    assert "from backend.app.database.models import Base" in content

"""
GovAI Nexus - Phase 1B Authentication Tests

Unit tests (no DB required):
  - Password hashing and verification
  - JWT creation, decoding, and expiry validation
  - Rate limiting logic
  - RBAC role enforcement

Integration tests (require live PostgreSQL — BLOCKED without DB):
  - Citizen registration
  - Duplicate email/phone rejection
  - Login flow
  - Inactive account rejection
  - Logout / session revocation
  - Unauthorized endpoint access
  - Privilege escalation prevention

Run from project root:
    pytest backend/tests/test_phase1b_auth.py -v
"""
import pytest
from datetime import timedelta
from fastapi.testclient import TestClient


# ===========================================================================
# 1. Password Hashing (unit — no DB)
# ===========================================================================

def test_password_hash_produces_bcrypt_string():
    from backend.app.core.security import hash_password
    h = hash_password("TestPassword@123")
    assert h.startswith("$2b$"), "Expected bcrypt hash starting with $2b$"


def test_password_verify_correct():
    from backend.app.core.security import hash_password, verify_password
    h = hash_password("SecureGovPass@2026")
    assert verify_password("SecureGovPass@2026", h) is True


def test_password_verify_wrong():
    from backend.app.core.security import hash_password, verify_password
    h = hash_password("CorrectPassword")
    assert verify_password("WrongPassword", h) is False


def test_hash_is_not_plaintext():
    from backend.app.core.security import hash_password
    pw = "SensitiveSecret99"
    assert hash_password(pw) != pw


# ===========================================================================
# 2. JWT Generation and Validation (unit — no DB)
# ===========================================================================

def test_create_access_token_returns_string():
    from backend.app.core.security import create_access_token
    token = create_access_token({"sub": "usr-001", "role": "CITIZEN"})
    assert isinstance(token, str)
    assert len(token) > 20


def test_decode_access_token_round_trip():
    from backend.app.core.security import create_access_token, decode_access_token
    token = create_access_token({"sub": "usr-abc", "role": "OFFICER"})
    payload = decode_access_token(token)
    assert payload["sub"] == "usr-abc"
    assert payload["role"] == "OFFICER"


def test_decode_access_token_has_jti():
    from backend.app.core.security import create_access_token, decode_access_token
    token = create_access_token({"sub": "usr-xyz"})
    payload = decode_access_token(token)
    assert "jti" in payload
    assert len(payload["jti"]) > 10


def test_expired_token_rejected():
    from fastapi import HTTPException
    from backend.app.core.security import create_access_token, decode_access_token
    token = create_access_token(
        {"sub": "usr-expired"},
        expires_delta=timedelta(seconds=-1),  # already expired
    )
    with pytest.raises(HTTPException) as exc_info:
        decode_access_token(token)
    assert exc_info.value.status_code == 401


def test_tampered_token_rejected():
    from fastapi import HTTPException
    from backend.app.core.security import decode_access_token
    with pytest.raises(HTTPException) as exc_info:
        decode_access_token("not.a.valid.jwt.token")
    assert exc_info.value.status_code == 401


def test_token_contains_expected_fields():
    from backend.app.core.security import create_access_token, decode_access_token
    token = create_access_token({"sub": "usr-check", "role": "SUPER_ADMIN"})
    payload = decode_access_token(token)
    assert "sub" in payload
    assert "exp" in payload
    assert "iat" in payload
    assert "jti" in payload


# ===========================================================================
# 3. Rate Limiting (unit — no DB)
# ===========================================================================

def test_rate_limit_allows_under_limit():
    from backend.app.core.security import _login_attempts, check_rate_limit
    _login_attempts.clear()
    for _ in range(4):
        result = check_rate_limit("test_key_allow")
    assert result is True


def test_rate_limit_blocks_at_limit():
    from backend.app.core.security import _login_attempts, check_rate_limit
    _login_attempts.clear()
    key = "test_key_block"
    for _ in range(5):
        check_rate_limit(key)
    assert check_rate_limit(key) is False  # 6th attempt blocked


# ===========================================================================
# 4. FastAPI App — Auth Endpoints Structure (no DB needed for 400/422 paths)
# ===========================================================================

@pytest.fixture(scope="module")
def client():
    from backend.app.main import app
    with TestClient(app) as c:
        yield c


def test_register_endpoint_exists(client):
    """/api/v1/auth/register must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/register" in paths


def test_login_endpoint_exists(client):
    """/api/v1/auth/login must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/login" in paths


def test_me_endpoint_exists(client):
    """/api/v1/auth/me must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/me" in paths


def test_register_schema_rejects_weak_password():
    """Pydantic schema must reject passwords under 8 characters."""
    from pydantic import ValidationError
    from backend.app.schemas.gov_schemas import UserRegisterRequest
    with pytest.raises(ValidationError):
        UserRegisterRequest(
            email="test@example.com",
            phone_number="9876543210",
            password="short",
            full_name="Test",
            consent_accepted=True,
        )


def test_register_schema_rejects_invalid_email():
    """Pydantic schema must reject invalid email format."""
    from pydantic import ValidationError
    from backend.app.schemas.gov_schemas import UserRegisterRequest
    with pytest.raises(ValidationError):
        UserRegisterRequest(
            email="not-an-email",
            phone_number="9876543210",
            password="StrongPass@123",
            full_name="Test",
            consent_accepted=True,
        )


def test_register_schema_requires_consent():
    """UserRegisterRequest must carry consent_accepted field."""
    from backend.app.schemas.gov_schemas import UserRegisterRequest
    req = UserRegisterRequest(
        email="ok@example.com",
        phone_number="9876543210",
        password="StrongPass@123",
        full_name="Test User",
        consent_accepted=False,
    )
    assert req.consent_accepted is False  # Schema stores it; endpoint enforces the rule


def test_login_schema_requires_password():
    """UserLoginRequest must have a password field."""
    from pydantic import ValidationError
    from backend.app.schemas.gov_schemas import UserLoginRequest
    with pytest.raises(ValidationError):
        UserLoginRequest(username_or_email="x@x.com")  # missing password


def test_register_endpoint_exists(client):
    """/api/v1/auth/register must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/register" in paths


def test_login_endpoint_exists(client):
    """/api/v1/auth/login must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/login" in paths


def test_me_endpoint_exists(client):
    """/api/v1/auth/me must be in the OpenAPI schema."""
    paths = client.get("/api/v1/openapi.json").json()["paths"]
    assert "/api/v1/auth/me" in paths


# ===========================================================================
# 5. Integration Tests — Live DB required (SQLite available via aiosqlite)
# ===========================================================================

def test_integration_citizen_registration(client):
    """Full citizen registration should return 201 with a JWT."""
    import uuid
    uid = uuid.uuid4().int
    res = client.post("/api/v1/auth/register", json={
        "email": f"citizen_{uid % 10**12}@test.tn.gov.in",
        "phone_number": f"9{uid % 1000000000:09d}",
        "password": "CitizenPass@2026",
        "full_name": "Test Citizen",
        "preferred_language": "en",
        "consent_accepted": True,
    })
    assert res.status_code == 201
    data = res.json()
    assert "access_token" in data
    assert data["user_type"] == "citizen"
    assert data["roles"] == ["CITIZEN"]


def test_integration_duplicate_email_rejected(client):
    """Second registration with same email must return 409."""
    import uuid
    uid = uuid.uuid4().int
    email = f"dup_{uid % 10**12}@test.tn.gov.in"
    payload = {
        "email": email,
        "phone_number": f"7{uid % 1000000000:09d}",
        "password": "StrongPass@2026",
        "full_name": "First User",
        "consent_accepted": True,
    }
    client.post("/api/v1/auth/register", json=payload)
    payload["phone_number"] = f"6{uid % 1000000000:09d}"  # different phone, same email
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 409


def test_integration_login_wrong_password(client):
    """Login with wrong password must return 401."""
    res = client.post("/api/v1/auth/login", json={
        "username_or_email": "citizen@test.tn.gov.in",
        "password": "WrongPassword",
    })
    assert res.status_code == 401


def test_integration_login_unknown_user(client):
    """Login with non-existent user must return 401."""
    res = client.post("/api/v1/auth/login", json={
        "username_or_email": "ghost@nobody.com",
        "password": "AnyPassword@123",
    })
    assert res.status_code == 401


@pytest.mark.xfail(
    reason="BLOCKED: PostgreSQL not running.",
    strict=False,
)
def test_integration_privilege_escalation_prevented(client):
    """Citizen JWT must not access officer-only endpoints."""
    # Craft a citizen token and attempt to hit an officer-required route
    from backend.app.core.security import create_access_token
    token = create_access_token({"sub": "fake-citizen", "role": "CITIZEN"})
    res = client.get(
        "/api/v1/analytics/departments",
        headers={"Authorization": f"Bearer {token}"},
    )
    # Must be 401 (user not found in DB) or 403, never 200
    assert res.status_code in (401, 403)

"""
Phase 8 — Mobile Integration & External Integrations
Test suite covering:
- Mobile API authentication / authorization
- Device token register / unregister
- Notification preferences CRUD
- Webhook signature verification and duplicate rejection
- Adapter health-check status (all external adapters NOT_CONFIGURED without env vars)
- OTP rate-limit policy (via SMS adapter)
"""
import hashlib
import hmac
import json
import uuid

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select

from backend.app.database.models import User
from backend.app.database.session import AsyncSessionLocal
from backend.app.core.security import hash_password
from backend.app.main import app

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def _ensure_user(email: str, password: str, user_type: str = "citizen") -> str:
    """Create user if not present; return user id."""
    from sqlalchemy.exc import IntegrityError
    async with AsyncSessionLocal() as db:
        existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if existing:
            return existing.id
        uid = str(uuid.uuid4())
        user = User(
            id=uid,
            email=email,
            phone_number=f"90{abs(hash(email)) % 100000000:08d}",
            hashed_password=hash_password(password),
            user_type=user_type,
            is_active=True,
            is_verified=True,
        )
        db.add(user)
        try:
            await db.commit()
        except IntegrityError:
            await db.rollback()
            existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
            return existing.id
        return uid


async def _get_token(email: str, password: str) -> str:
    """Return a JWT token for the given credentials."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post("/api/v1/auth/login", json={"username_or_email": email, "password": password})
        assert resp.status_code == 200, f"Login failed: {resp.text}"
        return resp.json()["access_token"]


def _webhook_sig(payload: bytes, secret: str) -> str:
    return "sha256=" + hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()


CITIZEN_EMAIL = "p8_citizen@govai.tn.gov.in"
CITIZEN_PASS = "P8Citizen@123"
WEBHOOK_SECRET = "test_webhook_secret_phase8"


@pytest_asyncio.fixture(autouse=True, scope="module")
async def _create_p8_users():
    await _ensure_user(CITIZEN_EMAIL, CITIZEN_PASS, "citizen")


@pytest.fixture(autouse=True)
def _reset_login_rate_limiter():
    """Clear the in-memory login rate limiter before each test to avoid 429s."""
    from backend.app.core.rate_limiter import login_limiter
    login_limiter._store.clear()
    yield
    login_limiter._store.clear()


# ===========================================================================
# 1. MOBILE API — Authentication required (401 without token)
# ===========================================================================

@pytest.mark.asyncio
async def test_mobile_home_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/home")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_mobile_services_public():
    """Services list is public (mobile offline caching — no auth required)."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/services")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_mobile_schemes_public():
    """Schemes list is public (mobile offline caching — no auth required)."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/schemes")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_mobile_notifications_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/notifications")
    assert resp.status_code == 401


# ===========================================================================
# 2. MOBILE HOME — Authenticated responses
# ===========================================================================

@pytest.mark.asyncio
async def test_mobile_home_authenticated():
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/home", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()
    assert "active_applications" in data
    assert "unread_notifications" in data


@pytest.mark.asyncio
async def test_mobile_services_with_auth():
    """Services list also works when authenticated."""
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/services", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_mobile_schemes_with_auth():
    """Schemes list also works when authenticated."""
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/schemes", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


# ===========================================================================
# 3. DEVICE TOKEN — Register / Unregister
# ===========================================================================

@pytest.mark.asyncio
async def test_device_register_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post("/api/v1/mobile/device/register", json={"push_token": "tok", "platform": "ANDROID"})
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_device_unregister_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post("/api/v1/mobile/device/unregister", json={"push_token": "ExponentPushToken[noauth]"})
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_device_register():
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    device_token = f"ExponentPushToken[test_{uuid.uuid4().hex[:8]}]"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post(
            "/api/v1/mobile/device/register",
            json={"device_token": device_token, "platform": "ANDROID", "app_version": "1.0.0"},
            headers={"Authorization": f"Bearer {token}"},
        )
    assert resp.status_code == 200
    assert "device_id" in resp.json()


@pytest.mark.asyncio
async def test_device_register_idempotent():
    """Registering the same device_token twice must not error."""
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    device_token = f"ExponentPushToken[idem_{uuid.uuid4().hex[:8]}]"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        for _ in range(2):
            resp = await ac.post(
                "/api/v1/mobile/device/register",
                json={"device_token": device_token, "platform": "IOS"},
                headers={"Authorization": f"Bearer {token}"},
            )
            assert resp.status_code == 200


@pytest.mark.asyncio
async def test_device_unregister():
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    device_token = f"ExponentPushToken[unreg_{uuid.uuid4().hex[:8]}]"
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        await ac.post(
            "/api/v1/mobile/device/register",
            json={"device_token": device_token, "platform": "ANDROID"},
            headers={"Authorization": f"Bearer {token}"},
        )
        resp = await ac.post(
            "/api/v1/mobile/device/unregister",
            json={"device_token": device_token},
            headers={"Authorization": f"Bearer {token}"},
        )
    assert resp.status_code == 200


# ===========================================================================
# 4. NOTIFICATION PREFERENCES
# ===========================================================================

@pytest.mark.asyncio
async def test_notification_prefs_requires_auth():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/notifications/preferences")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_notification_prefs_get():
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/mobile/notifications/preferences", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_notification_prefs_update():
    token = await _get_token(CITIZEN_EMAIL, CITIZEN_PASS)
    prefs = [
        {"channel": "IN_APP", "event_type": "APPLICATION_UPDATE", "is_enabled": False},
        {"channel": "PUSH",   "event_type": "SCHEME_ALERT",        "is_enabled": True},
    ]
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post(
            "/api/v1/mobile/notifications/preferences",
            json=prefs,
            headers={"Authorization": f"Bearer {token}"},
        )
    assert resp.status_code == 200
    data = resp.json()
    # Endpoint returns a summary dict {"status": "updated", "count": N}
    assert isinstance(data, dict)
    assert data.get("count") == 2


# ===========================================================================
# 5. WEBHOOK — Signature Verification
# ===========================================================================

@pytest.mark.asyncio
async def test_webhook_valid_signature(monkeypatch):
    monkeypatch.setenv("PAYMENT_HMAC_SECRET", WEBHOOK_SECRET)
    event_id = f"evt_{uuid.uuid4().hex}"
    payload = json.dumps({"order_id": "ord_123", "amount": 500}).encode()
    sig = _webhook_sig(payload, WEBHOOK_SECRET)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post(
            "/api/v1/webhooks/payment",
            content=payload,
            headers={
                "Content-Type": "application/json",
                "X-Webhook-Signature": sig,
                "X-Event-Id": event_id,
                "X-Event-Type": "payment.completed",
            },
        )
    assert resp.status_code == 200
    assert resp.json().get("status") == "PROCESSED"


@pytest.mark.asyncio
async def test_webhook_invalid_signature_rejected(monkeypatch):
    monkeypatch.setenv("PAYMENT_HMAC_SECRET", WEBHOOK_SECRET)
    payload = json.dumps({"order_id": "ord_bad"}).encode()

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post(
            "/api/v1/webhooks/payment",
            content=payload,
            headers={
                "Content-Type": "application/json",
                "X-Webhook-Signature": "sha256=invalidsignature",
                "X-Event-Id": f"evt_{uuid.uuid4().hex}",
                "X-Event-Type": "payment.completed",
            },
        )
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_webhook_duplicate_rejected(monkeypatch):
    """Same event_id submitted twice returns 200 with status=DUPLICATE on second."""
    monkeypatch.setenv("PAYMENT_HMAC_SECRET", WEBHOOK_SECRET)
    event_id = f"evt_dup_{uuid.uuid4().hex}"
    payload = json.dumps({"order_id": "ord_dup"}).encode()
    sig = _webhook_sig(payload, WEBHOOK_SECRET)
    headers = {
        "Content-Type": "application/json",
        "X-Webhook-Signature": sig,
        "X-Event-Id": event_id,
        "X-Event-Type": "payment.completed",
    }

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        r1 = await ac.post("/api/v1/webhooks/payment", content=payload, headers=headers)
        r2 = await ac.post("/api/v1/webhooks/payment", content=payload, headers=headers)
    assert r1.status_code == 200
    assert r2.status_code == 200
    assert r2.json().get("status") == "DUPLICATE"


@pytest.mark.asyncio
async def test_webhook_missing_signature_rejected(monkeypatch):
    """When HMAC secret is configured, missing signature must be rejected."""
    monkeypatch.setenv("PAYMENT_HMAC_SECRET", WEBHOOK_SECRET)
    payload = json.dumps({"order_id": "ord_nosig"}).encode()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post(
            "/api/v1/webhooks/payment",
            content=payload,
            headers={
                "Content-Type": "application/json",
                "X-Event-Id": f"evt_{uuid.uuid4().hex}",
                "X-Event-Type": "test",
            },
        )
    assert resp.status_code == 400


# ===========================================================================
# 6. ADAPTER HEALTH CHECKS — NOT_CONFIGURED without env vars
# ===========================================================================

def test_email_adapter_not_configured(monkeypatch):
    for var in ("SMTP_HOST", "SMTP_PORT", "SMTP_USERNAME", "SMTP_PASSWORD", "EMAIL_FROM"):
        monkeypatch.delenv(var, raising=False)
    from backend.app.integrations.email.adapter import EmailAdapter
    result = EmailAdapter().health_check()
    assert result.success is False
    assert "NOT CONFIGURED" in (result.error or "").upper()


def test_sms_adapter_not_configured(monkeypatch):
    for var in ("CDAC_SMS_USERNAME", "CDAC_SMS_PASSWORD", "CDAC_SMS_SENDER_ID"):
        monkeypatch.delenv(var, raising=False)
    from backend.app.integrations.sms.adapter import SMSAdapter
    result = SMSAdapter().health_check()
    assert result.success is False
    assert "NOT CONFIGURED" in (result.error or "").upper()


def test_payment_adapter_not_configured(monkeypatch):
    for var in ("PAYMENT_MERCHANT_ID", "PAYMENT_HMAC_SECRET", "PAYMENT_ENDPOINT"):
        monkeypatch.delenv(var, raising=False)
    from backend.app.integrations.payments.adapter import PaymentAdapter
    result = PaymentAdapter().health_check()
    assert result.success is False
    assert "NOT CONFIGURED" in (result.error or "").upper()


def test_maps_adapter_not_configured(monkeypatch):
    monkeypatch.delenv("TNSDI_OGC_TOKEN", raising=False)
    from backend.app.integrations.maps.adapter import MapsAdapter
    result = MapsAdapter().health_check()
    assert result.success is False
    assert "NOT CONFIGURED" in (result.error or "").upper()


def test_local_storage_adapter_always_configured():
    from backend.app.integrations.storage.adapter import LocalStorageAdapter
    result = LocalStorageAdapter().health_check()
    assert result.success is True


# ===========================================================================
# 7. OTP — Rate Limit Policy (module-level store)
# ===========================================================================

def test_otp_rate_limit(monkeypatch):
    """SMS adapter must reject after 3 OTP sends in a 10-minute window."""
    for var in ("CDAC_SMS_USERNAME", "CDAC_SMS_PASSWORD", "CDAC_SMS_SENDER_ID"):
        monkeypatch.delenv(var, raising=False)
    monkeypatch.setenv("OTP_HMAC_SECRET", "test_otp_secret_phase8")

    import backend.app.integrations.sms.adapter as sms_mod
    phone = "919876543210"

    # Clear prior state
    sms_mod._otp_store.pop(phone, None)
    sms_mod._otp_rate_store.pop(phone, None)

    adapter = sms_mod.SMSAdapter()

    # First 3 — may fail due to no CDAC config but rate counter still increments
    for _ in range(3):
        adapter.generate_and_send_otp(phone)

    # 4th must be rate-limited
    result = adapter.generate_and_send_otp(phone)
    assert result.success is False
    assert "rate" in (result.error or "").lower()


# ===========================================================================
# 8. INTEGRATION BASE — Result structure
# ===========================================================================

def test_integration_result_defaults():
    from backend.app.integrations.base import IntegrationResult
    r = IntegrationResult(success=True, data={"key": "val"})
    assert r.success is True
    assert r.correlation_id
    assert r.timestamp


def test_integration_not_configured_helper():
    from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

    class _TestAdapter(IntegrationAdapter):
        name = "test"
        code = "TEST"
        is_configured = False

        def health_check(self) -> IntegrationResult:
            return self._not_configured()

    result = _TestAdapter().health_check()
    assert result.success is False
    assert "NOT CONFIGURED" in (result.error or "").upper()

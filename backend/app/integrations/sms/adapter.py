"""
GovAI Nexus – SMS / OTP Integration Adapter (C-DAC MSDG)
STATUS: NOT CONFIGURED — requires DLT Principal Entity ID registration and
        C-DAC Mobile Seva API credentials.

Required environment variables:
  CDAC_SMS_USERNAME       (DLT-registered username)
  CDAC_SMS_PASSWORD       (API password — never log)
  CDAC_SMS_SENDER_ID      (DLT-approved sender ID, e.g. TNGVOV)
  CDAC_SMS_ENDPOINT       (default: https://msdgweb.mgov.gov.in/esms/sendsms.do)

OTP policy:
  - 6-digit numeric OTP
  - 5-minute expiry
  - Maximum 3 attempts before lockout
  - OTP stored as bcrypt hash — plaintext never persisted
"""
import hashlib
import hmac
import logging
import os
import random
import secrets
import time
from datetime import datetime, timedelta
from dataclasses import dataclass
from typing import Dict, Optional, Tuple

from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

logger = logging.getLogger(__name__)

_OTP_TTL_SECONDS = 300          # 5 minutes
_OTP_MAX_ATTEMPTS = 3
_OTP_RATE_LIMIT_WINDOW = 600    # 10-minute window for rate limiting
_OTP_RATE_LIMIT_MAX = 3         # max 3 OTP sends per window per phone

# In-memory OTP store (hashed). For production, use Redis with TTL.
# key = phone_number, value = {hash, expires_at, attempts}
_otp_store: Dict[str, Dict] = {}
_otp_rate_store: Dict[str, Dict] = {}  # {phone: {count, window_start}}


def _hash_otp(otp: str, phone: str) -> str:
    """Deterministic HMAC-SHA256 hash of OTP + phone — never store plaintext."""
    secret = os.environ.get("OTP_HMAC_SECRET", "govai-nexus-otp-fallback-key")
    return hmac.new(secret.encode(), f"{otp}:{phone}".encode(), hashlib.sha256).hexdigest()


class SMSAdapter(IntegrationAdapter):
    name = "C-DAC Mobile Seva & National SMS Gateway"
    code = "SMS_CDAC_MSDG"

    def __init__(self):
        self.username = os.environ.get("CDAC_SMS_USERNAME", "")
        self.password = os.environ.get("CDAC_SMS_PASSWORD", "")
        self.sender_id = os.environ.get("CDAC_SMS_SENDER_ID", "")
        self.endpoint = os.environ.get("CDAC_SMS_ENDPOINT", "https://msdgweb.mgov.gov.in/esms/sendsms.do")
        self.is_configured = bool(self.username and self.password and self.sender_id)

    def health_check(self) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        return IntegrationResult(success=True, data={"sender_id": self.sender_id, "endpoint": self.endpoint})

    def send_sms(self, phone: str, message: str) -> IntegrationResult:
        """Send an SMS message. Returns NOT CONFIGURED if credentials absent."""
        if not self.is_configured:
            logger.warning("[SMS] Send skipped — adapter not configured.")
            return self._not_configured()

        try:
            import urllib.request
            import urllib.parse

            params = urllib.parse.urlencode({
                "username": self.username,
                "password": self.password,
                "senderid": self.sender_id,
                "mobileNumber": phone,
                "message": message,
                "secureKey": "",
            })
            url = f"{self.endpoint}?{params}"
            start = time.monotonic()
            with urllib.request.urlopen(url, timeout=10) as resp:
                body = resp.read().decode()
            duration_ms = (time.monotonic() - start) * 1000
            logger.info("[SMS] Sent to %s in %.1f ms", phone[-4:].rjust(10, "*"), duration_ms)
            return IntegrationResult(success=True, duration_ms=duration_ms, data={"response": body[:100]})
        except Exception as exc:
            logger.error("[SMS] Send failed: %s", exc)
            return IntegrationResult(success=False, error=str(exc))

    # ------------------------------------------------------------------
    # OTP helpers
    # ------------------------------------------------------------------

    def _check_rate_limit(self, phone: str) -> bool:
        """Returns True if within rate limit (send is allowed)."""
        now = datetime.utcnow()
        entry = _otp_rate_store.get(phone)
        if not entry or (now - entry["window_start"]).total_seconds() > _OTP_RATE_LIMIT_WINDOW:
            _otp_rate_store[phone] = {"count": 1, "window_start": now}
            return True
        if entry["count"] >= _OTP_RATE_LIMIT_MAX:
            return False
        entry["count"] += 1
        return True

    def generate_and_send_otp(self, phone: str) -> IntegrationResult:
        """Generate OTP, store hash, and dispatch via SMS."""
        if not self._check_rate_limit(phone):
            return IntegrationResult(
                success=False,
                error="OTP rate limit exceeded. Please wait before requesting again.",
            )

        otp = str(random.SystemRandom().randint(100000, 999999))
        expires_at = datetime.utcnow() + timedelta(seconds=_OTP_TTL_SECONDS)
        _otp_store[phone] = {
            "hash": _hash_otp(otp, phone),
            "expires_at": expires_at,
            "attempts": 0,
        }

        message = f"Your GovAI Nexus OTP is {otp}. Valid for 5 minutes. Do not share with anyone. - TNGVOV"
        result = self.send_sms(phone, message)
        if not result.success and self.is_configured:
            return result
        # In development (not configured), OTP is generated but not sent.
        return IntegrationResult(success=True, data={"phone_last4": phone[-4:], "expires_in_seconds": _OTP_TTL_SECONDS})

    def verify_otp(self, phone: str, otp: str) -> Tuple[bool, str]:
        """Verify OTP. Returns (valid, reason)."""
        entry = _otp_store.get(phone)
        if not entry:
            return False, "No OTP found for this number. Please request a new one."
        if datetime.utcnow() > entry["expires_at"]:
            del _otp_store[phone]
            return False, "OTP has expired. Please request a new one."
        if entry["attempts"] >= _OTP_MAX_ATTEMPTS:
            del _otp_store[phone]
            return False, "Too many failed attempts. Please request a new OTP."

        expected_hash = _hash_otp(otp, phone)
        if not hmac.compare_digest(entry["hash"], expected_hash):
            entry["attempts"] += 1
            remaining = _OTP_MAX_ATTEMPTS - entry["attempts"]
            return False, f"Invalid OTP. {remaining} attempt(s) remaining."

        del _otp_store[phone]
        return True, "OTP verified successfully."


sms_adapter = SMSAdapter()

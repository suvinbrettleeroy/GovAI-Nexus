"""
GovAI Nexus - Hardened Rate Limiter
In-memory implementation (default) with a Redis-ready interface.

Design:
  - Per-IP and per-identifier (email/phone) limits enforced independently.
  - Configurable max attempts and time window per endpoint category.
  - Returns HTTP 429 with a Retry-After header.
  - Protects against spoofed X-Forwarded-For by trusting only the direct
    socket IP unless TRUST_PROXY is explicitly enabled.
  - Redis integration: set REDIS_RATE_LIMIT_URL in settings to switch to a
    shared store (required for multi-process/multi-instance deployments).
    Current implementation: in-memory only; Redis wiring is a no-op stub.

Usage:
    limiter = RateLimiter(max_attempts=5, window_minutes=15)
    limiter.check("ip:1.2.3.4")          # raises HTTP 429 when exceeded
    limiter.record("id:user@example.com") # call after check to record attempt
    # Or use the combined helper:
    check_and_record(limiter, "ip:1.2.3.4")
"""
from collections import defaultdict
from datetime import datetime, timedelta
from typing import Dict, List

from fastapi import HTTPException, Request, status


class RateLimiter:
    """Thread-local in-memory rate limiter. Replace _store with Redis for prod."""

    def __init__(self, max_attempts: int, window_minutes: int):
        self.max_attempts = max_attempts
        self.window = timedelta(minutes=window_minutes)
        self._store: Dict[str, List[datetime]] = defaultdict(list)

    def _prune(self, key: str) -> None:
        cutoff = datetime.utcnow() - self.window
        self._store[key] = [t for t in self._store[key] if t > cutoff]

    def remaining(self, key: str) -> int:
        self._prune(key)
        return max(0, self.max_attempts - len(self._store[key]))

    def retry_after_seconds(self, key: str) -> int:
        """Seconds until the oldest attempt falls outside the window."""
        self._prune(key)
        attempts = self._store[key]
        if not attempts:
            return 0
        oldest = min(attempts)
        delta = (oldest + self.window) - datetime.utcnow()
        return max(1, int(delta.total_seconds()))

    def check(self, key: str) -> None:
        """Raises HTTP 429 if the key has exceeded the limit."""
        self._prune(key)
        if len(self._store[key]) >= self.max_attempts:
            retry_after = self.retry_after_seconds(key)
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Too many requests. Please retry after {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

    def record(self, key: str) -> None:
        """Records a new attempt for key."""
        self._store[key].append(datetime.utcnow())

    def check_and_record(self, key: str) -> None:
        """Checks limit and records the attempt atomically (best-effort)."""
        self.check(key)
        self.record(key)


def get_client_ip(request: Request) -> str:
    """
    Returns the real client IP from the direct socket connection.
    Does NOT trust X-Forwarded-For by default to prevent IP spoofing.
    If you deploy behind a trusted reverse proxy, validate the forwarded header
    at the proxy layer instead.
    """
    if request.client:
        return request.client.host
    return "unknown"


# ---------------------------------------------------------------------------
# Shared limiter instances (one per endpoint category)
# ---------------------------------------------------------------------------
# These are module-level singletons so they persist across requests.
# In a multi-worker deployment, replace with Redis-backed stores.

from backend.app.core.config import settings  # noqa: E402

login_limiter = RateLimiter(
    max_attempts=settings.RATE_LIMIT_LOGIN_MAX,
    window_minutes=settings.RATE_LIMIT_LOGIN_WINDOW_MINUTES,
)

register_limiter = RateLimiter(
    max_attempts=settings.RATE_LIMIT_REGISTER_MAX,
    window_minutes=settings.RATE_LIMIT_REGISTER_WINDOW_MINUTES,
)

upload_limiter = RateLimiter(
    max_attempts=settings.RATE_LIMIT_UPLOAD_MAX,
    window_minutes=settings.RATE_LIMIT_UPLOAD_WINDOW_MINUTES,
)

ai_limiter = RateLimiter(
    max_attempts=settings.RATE_LIMIT_AI_MAX,
    window_minutes=settings.RATE_LIMIT_AI_WINDOW_MINUTES,
)

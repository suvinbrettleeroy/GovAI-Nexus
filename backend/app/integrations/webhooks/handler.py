"""
GovAI Nexus – Webhook Reliability Handler
Provides signature verification, idempotency, and event logging for inbound webhooks.
"""
import hashlib
import hmac
import logging
import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from backend.app.integrations.base import sha256_hex

logger = logging.getLogger(__name__)


class WebhookVerificationError(Exception):
    pass


class WebhookDuplicateError(Exception):
    pass


def verify_hmac_signature(
    raw_body: bytes,
    received_signature: str,
    secret: str,
    algorithm: str = "sha256",
) -> bool:
    """
    Verify an HMAC-SHA256 webhook signature.
    Returns True only if the signature is valid.
    Never logs the secret.
    """
    expected = hmac.new(
        secret.encode("utf-8"),
        raw_body,
        hashlib.sha256 if algorithm == "sha256" else hashlib.sha512,
    ).hexdigest()
    return hmac.compare_digest(expected, received_signature.lower().removeprefix("sha256="))


def compute_payload_hash(raw_body: bytes) -> str:
    return sha256_hex(raw_body)


def build_idempotency_key(provider: str, event_id: str) -> str:
    return f"{provider}:{event_id}"


class WebhookProcessor:
    """
    Stateless webhook processing helper.
    Persistence (WebhookEvent table) is handled by the calling endpoint.
    """

    def process(
        self,
        provider: str,
        event_type: str,
        event_id: str,
        raw_body: bytes,
        signature: Optional[str],
        secret: Optional[str],
    ) -> Dict[str, Any]:
        """
        Returns processing context dict.
        Raises WebhookVerificationError on bad signature.
        Duplicate detection must be done by the caller using the idempotency_key.
        """
        idempotency_key = build_idempotency_key(provider, event_id)
        payload_hash = compute_payload_hash(raw_body)

        signature_verified = False
        if secret and signature:
            signature_verified = verify_hmac_signature(raw_body, signature, secret)
            if not signature_verified:
                raise WebhookVerificationError(
                    f"Webhook signature verification failed for provider={provider} event={event_id}"
                )
        elif secret:
            # Secret configured but no signature provided — reject
            raise WebhookVerificationError(
                f"Missing webhook signature for provider={provider}"
            )

        return {
            "id": str(uuid.uuid4()),
            "idempotency_key": idempotency_key,
            "provider": provider,
            "event_type": event_type,
            "payload_hash": payload_hash,
            "signature_verified": signature_verified,
            "processing_status": "RECEIVED",
            "received_at": datetime.utcnow(),
        }


webhook_processor = WebhookProcessor()

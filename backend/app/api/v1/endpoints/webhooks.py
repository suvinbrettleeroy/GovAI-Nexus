"""
GovAI Nexus – Phase 8 Webhook Receiver Endpoint
Receives inbound webhooks from authorized external providers (payment gateway, SMS delivery receipts).
Implements signature verification, idempotency, and event logging.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.database.session import get_db
from backend.app.database.models import WebhookEvent
from backend.app.integrations.webhooks.handler import (
    WebhookProcessor,
    WebhookVerificationError,
    compute_payload_hash,
    build_idempotency_key,
)

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])

_processor = WebhookProcessor()

# Provider → HMAC secret env-var name mapping
_PROVIDER_SECRETS: Dict[str, Optional[str]] = {
    "payment": None,   # loaded from PAYMENT_HMAC_SECRET at runtime
    "sms": None,       # loaded from CDAC_SMS_WEBHOOK_SECRET at runtime
}


async def _get_provider_secret(provider: str) -> Optional[str]:
    import os
    secrets_map = {
        "payment": os.environ.get("PAYMENT_HMAC_SECRET"),
        "sms": os.environ.get("CDAC_SMS_WEBHOOK_SECRET"),
    }
    return secrets_map.get(provider)


@router.post("/{provider}")
async def receive_webhook(
    provider: str,
    request: Request,
    x_webhook_signature: Optional[str] = Header(None, alias="X-Webhook-Signature"),
    x_event_id: Optional[str] = Header(None, alias="X-Event-Id"),
    x_event_type: Optional[str] = Header(None, alias="X-Event-Type"),
    db: AsyncSession = Depends(get_db),
):
    """
    Generic webhook receiver.
    - Verifies HMAC signature if secret is configured for the provider
    - Rejects duplicate events (idempotency)
    - Logs every event to webhook_events table
    - Never logs raw payload or secrets
    """
    provider = provider.lower()
    if provider not in ("payment", "sms"):
        raise HTTPException(status_code=404, detail=f"No webhook handler for provider '{provider}'.")

    raw_body = await request.body()
    event_id = x_event_id or str(uuid.uuid4())
    event_type = x_event_type or "UNKNOWN"
    idempotency_key = build_idempotency_key(provider, event_id)
    payload_hash = compute_payload_hash(raw_body)

    # Idempotency: reject duplicate events
    existing = (await db.execute(
        select(WebhookEvent).where(WebhookEvent.idempotency_key == idempotency_key)
    )).scalar_one_or_none()
    if existing:
        return {"status": "DUPLICATE", "message": "Event already processed."}

    # Signature verification
    secret = await _get_provider_secret(provider)
    signature_verified = False
    processing_status = "RECEIVED"
    processing_error = None

    try:
        ctx = _processor.process(
            provider=provider,
            event_type=event_type,
            event_id=event_id,
            raw_body=raw_body,
            signature=x_webhook_signature,
            secret=secret,
        )
        signature_verified = ctx["signature_verified"]
    except WebhookVerificationError as exc:
        processing_status = "FAILED"
        processing_error = str(exc)
        # Still persist the rejected event for audit
        webhook_event = WebhookEvent(
            id=str(uuid.uuid4()),
            idempotency_key=idempotency_key,
            provider=provider,
            event_type=event_type,
            payload_hash=payload_hash,
            signature_verified=False,
            processing_status="FAILED",
            processing_error=processing_error,
            received_at=datetime.utcnow(),
        )
        db.add(webhook_event)
        await db.commit()
        raise HTTPException(status_code=400, detail="Webhook signature verification failed.")

    # Persist valid event
    webhook_event = WebhookEvent(
        id=str(uuid.uuid4()),
        idempotency_key=idempotency_key,
        provider=provider,
        event_type=event_type,
        payload_hash=payload_hash,
        signature_verified=signature_verified,
        processing_status="PROCESSED",
        received_at=datetime.utcnow(),
        processed_at=datetime.utcnow(),
    )
    db.add(webhook_event)
    await db.commit()

    return {"status": "PROCESSED", "event_id": event_id, "provider": provider}

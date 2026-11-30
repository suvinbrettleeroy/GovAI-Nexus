"""
GovAI Nexus – Payment Gateway Adapter (TN Treasury / SBI ePay)
STATUS: NOT CONFIGURED — requires PCI-DSS certification, TN Treasury authorization,
        and SBI ePay merchant credentials.

Required environment variables (SANDBOX / PRODUCTION):
  PAYMENT_MERCHANT_ID         (SBI ePay or treasury-assigned merchant ID)
  PAYMENT_HMAC_SECRET         (HMAC-SHA256 signing secret — never log)
  PAYMENT_ENDPOINT            (sandbox or production endpoint URL)
  PAYMENT_ENVIRONMENT         (SANDBOX or PRODUCTION — default SANDBOX)

Security requirements:
  - Payment orders are created server-side with idempotency keys
  - Client-side payment success is never trusted
  - Every transaction is verified server-side before marking as paid
  - Webhook signatures are verified before processing
  - No real payments are processed without PRODUCTION environment and credentials
"""
import hashlib
import hmac
import logging
import os
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, Optional

from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

logger = logging.getLogger(__name__)


@dataclass
class PaymentOrder:
    amount_paise: int               # amount in paise (1 INR = 100 paise)
    service_id: str
    application_id: str
    citizen_id: str
    description: str
    idempotency_key: str = field(default_factory=lambda: str(uuid.uuid4()))
    currency: str = "INR"


@dataclass
class PaymentVerification:
    order_id: str
    provider_payment_id: str
    provider_signature: str


class PaymentAdapter(IntegrationAdapter):
    name = "TN Treasury / SBI ePay Gateway"
    code = "PAYMENT_SBI_EPAY_TREASURY"

    def __init__(self):
        self.merchant_id = os.environ.get("PAYMENT_MERCHANT_ID", "")
        self.hmac_secret = os.environ.get("PAYMENT_HMAC_SECRET", "")
        self.endpoint = os.environ.get("PAYMENT_ENDPOINT", "")
        self.environment = os.environ.get("PAYMENT_ENVIRONMENT", "SANDBOX")
        self.is_configured = bool(self.merchant_id and self.hmac_secret and self.endpoint)

    def health_check(self) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        return IntegrationResult(
            success=True,
            data={"environment": self.environment, "merchant_id": self.merchant_id},
        )

    def create_order(self, order: PaymentOrder) -> IntegrationResult:
        """
        Creates a payment order server-side.
        In SANDBOX with no credentials, returns a mock order for UI development.
        In PRODUCTION, requires real credentials.
        """
        if self.environment == "PRODUCTION" and not self.is_configured:
            return self._not_configured()

        if not self.is_configured:
            # Development/sandbox stub — clearly marked
            order_id = f"SANDBOX_{order.idempotency_key[:8].upper()}"
            logger.info("[PAYMENT] Sandbox order created: %s (amount: ₹%.2f)", order_id, order.amount_paise / 100)
            return IntegrationResult(
                success=True,
                data={
                    "order_id": order_id,
                    "amount_paise": order.amount_paise,
                    "currency": order.currency,
                    "idempotency_key": order.idempotency_key,
                    "sandbox": True,
                    "note": "SANDBOX mode — no real payment processed",
                },
            )

        # Real order creation would go here when PAYMENT_ENDPOINT is configured
        return self._not_configured()

    def verify_payment(self, verification: PaymentVerification) -> IntegrationResult:
        """
        Verifies a payment server-side using HMAC signature.
        NEVER trust client-reported success — always verify here.
        """
        if not self.is_configured:
            return IntegrationResult(success=False, error="Payment gateway not configured for verification.")

        expected_sig = hmac.new(
            self.hmac_secret.encode(),
            f"{verification.order_id}|{verification.provider_payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(expected_sig, verification.provider_signature):
            logger.warning("[PAYMENT] Signature mismatch for order %s", verification.order_id)
            return IntegrationResult(success=False, error="Payment signature verification failed.")

        logger.info("[PAYMENT] Verified payment for order %s", verification.order_id)
        return IntegrationResult(success=True, data={"order_id": verification.order_id, "verified": True})


payment_adapter = PaymentAdapter()

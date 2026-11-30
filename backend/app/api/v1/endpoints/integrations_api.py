"""
GovAI Nexus - External Integrations Status

Reports the real configuration state of the Phase 8 integration adapters. An
adapter without credentials is reported as NOT_CONFIGURED; it is never shown as
healthy, because claiming an unconfigured government connector is operational is
worse than showing it is not set up.
"""
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException

from backend.app.integrations.email.adapter import EmailAdapter
from backend.app.integrations.maps.adapter import MapsAdapter
from backend.app.integrations.payments.adapter import PaymentAdapter
from backend.app.integrations.sms.adapter import SMSAdapter
from backend.app.integrations.storage.adapter import LocalStorageAdapter, S3StorageAdapter

router = APIRouter(prefix="/integrations", tags=["External Integrations"])


def _registry() -> List[Dict[str, Any]]:
    """Build the connector list from the actual adapters."""
    entries = [
        ("email", "Email / SMTP", "NOTIFICATION", "Email notifications", EmailAdapter),
        ("sms", "SMS & OTP (C-DAC MSDG)", "NOTIFICATION", "SMS and one-time passwords", SMSAdapter),
        ("payment", "Payment Gateway (SBI ePay)", "PAYMENT", "Application fee collection", PaymentAdapter),
        ("storage_local", "Local Document Storage", "STORAGE", "Private file storage", LocalStorageAdapter),
        ("storage_s3", "S3-Compatible Storage", "STORAGE", "Scalable file storage", S3StorageAdapter),
        ("maps", "Maps / GIS (TNSDI)", "GEOSPATIAL", "Maps and geographic services", MapsAdapter),
    ]

    out: List[Dict[str, Any]] = []
    for code, name, category, purpose, cls in entries:
        try:
            adapter = cls()
            configured = bool(getattr(adapter, "is_configured", False))
        except Exception:
            configured = False
        out.append({
            "id": code,
            "code": code.upper(),
            "name": name,
            "category": category,
            "purpose": purpose,
            "is_configured": configured,
            "status": "OPERATIONAL" if configured else "NOT_CONFIGURED",
            # Latency is not measured; no value is invented for it.
            "requires": None if configured else "Credentials and provider approval",
        })
    return out


@router.get("")
def list_integrations():
    """Registered external connectors and their real configuration state."""
    return _registry()


@router.get("/{connector_id}/status")
def get_connector_status(connector_id: str):
    """Configuration state for a single connector."""
    for item in _registry():
        if item["id"] == connector_id or item["code"] == connector_id.upper():
            return item
    raise HTTPException(status_code=404, detail=f"Integration '{connector_id}' not found.")


@router.post("/{connector_id}/test")
def test_connector_handshake(connector_id: str):
    """Run the adapter's own health check.

    An unconfigured adapter reports that honestly rather than simulating a ping.
    """
    for code, cls in {
        "email": EmailAdapter, "sms": SMSAdapter, "payment": PaymentAdapter,
        "storage_local": LocalStorageAdapter, "storage_s3": S3StorageAdapter,
        "maps": MapsAdapter,
    }.items():
        if code == connector_id:
            adapter = cls()
            result = adapter.health_check()
            return {
                "connector": code,
                "success": bool(getattr(result, "success", False)),
                "status": "OPERATIONAL" if getattr(result, "success", False) else "NOT_CONFIGURED",
                "message": getattr(result, "message", None),
            }
    raise HTTPException(status_code=404, detail=f"Integration '{connector_id}' not found.")

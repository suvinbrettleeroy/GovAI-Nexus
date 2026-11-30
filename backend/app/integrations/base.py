"""
GovAI Nexus – Base Integration Interface
All external integration adapters implement IntegrationAdapter.
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Dict, Optional
import hashlib
import uuid


@dataclass
class IntegrationResult:
    success: bool
    status_code: Optional[int] = None
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    duration_ms: Optional[float] = None
    correlation_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat())


class IntegrationAdapter(ABC):
    """Abstract base for every external integration adapter."""

    name: str = "base"
    code: str = "BASE"
    is_configured: bool = False

    @abstractmethod
    def health_check(self) -> IntegrationResult:
        """Return current health/configuration status."""

    def _not_configured(self) -> IntegrationResult:
        return IntegrationResult(
            success=False,
            error=f"{self.code} is NOT CONFIGURED. Set required environment variables and try again.",
        )


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def new_correlation_id() -> str:
    return str(uuid.uuid4())

"""
GovAI Nexus – Maps / GIS Integration Adapter (TNSDI)
STATUS: NOT CONFIGURED — requires OGC WMS/WFS token from Tamil Nadu Spatial Data Infrastructure.

Required environment variables:
  TNSDI_OGC_TOKEN       (OGC authentication token from tnsdi.tn.gov.in)
  TNSDI_WMS_ENDPOINT    (default: https://tnsdi.tn.gov.in/geoserver/wms)

Data usage:
  - Only used to discover nearby government offices and e-Sevai kiosks
  - Location data shared only with explicit user consent
  - No continuous or background location tracking
"""
import logging
import os

from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

logger = logging.getLogger(__name__)


class MapsAdapter(IntegrationAdapter):
    name = "TNSDI GIS Services"
    code = "MAPS_TNSDI_GIS"

    def __init__(self):
        self.token = os.environ.get("TNSDI_OGC_TOKEN", "")
        self.endpoint = os.environ.get("TNSDI_WMS_ENDPOINT", "https://tnsdi.tn.gov.in/geoserver/wms")
        self.is_configured = bool(self.token)

    def health_check(self) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        return IntegrationResult(success=True, data={"endpoint": self.endpoint})

    def find_nearby_offices(self, latitude: float, longitude: float, radius_km: float = 10) -> IntegrationResult:
        """Returns nearby government offices within radius_km. NOT CONFIGURED without token."""
        if not self.is_configured:
            return self._not_configured()
        # Real WFS query would go here
        return IntegrationResult(success=False, error="WFS query not yet implemented.")


maps_adapter = MapsAdapter()

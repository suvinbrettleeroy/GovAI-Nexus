"""
GovAI Nexus – Email Integration Adapter (NIC Gov.in SMTP)
STATUS: NOT CONFIGURED — requires NIC enterprise mail credentials and
        network access to relay.gov.in:465 (SMTPS).

Required environment variables:
  SMTP_HOST        (default: relay.gov.in)
  SMTP_PORT        (default: 465)
  SMTP_USERNAME    (NIC-issued username)
  SMTP_PASSWORD    (NIC-issued password — never log)
  EMAIL_FROM       (official sender address e.g. noreply@tn.gov.in)
"""
import os
import logging
import time
from dataclasses import dataclass
from typing import List, Optional

from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

logger = logging.getLogger(__name__)


@dataclass
class EmailMessage:
    to: List[str]
    subject: str
    body_text: str
    body_html: Optional[str] = None
    cc: Optional[List[str]] = None


class EmailAdapter(IntegrationAdapter):
    name = "NIC Gov.in Enterprise Mail"
    code = "EMAIL_NIC_CLOUD"

    def __init__(self):
        self.host = os.environ.get("SMTP_HOST", "")
        self.port = int(os.environ.get("SMTP_PORT", "465"))
        self.username = os.environ.get("SMTP_USERNAME", "")
        self.password = os.environ.get("SMTP_PASSWORD", "")
        self.from_addr = os.environ.get("EMAIL_FROM", "")
        self.is_configured = bool(self.host and self.username and self.password and self.from_addr)

    def health_check(self) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        return IntegrationResult(
            success=True,
            data={"host": self.host, "port": self.port, "from": self.from_addr},
        )

    def send(self, message: EmailMessage) -> IntegrationResult:
        """Send an email. Returns NOT CONFIGURED if credentials are absent."""
        if not self.is_configured:
            logger.warning("[EMAIL] Send skipped — adapter not configured.")
            return self._not_configured()

        try:
            import smtplib
            import ssl
            from email.mime.multipart import MIMEMultipart
            from email.mime.text import MIMEText

            msg = MIMEMultipart("alternative")
            msg["Subject"] = message.subject
            msg["From"] = self.from_addr
            msg["To"] = ", ".join(message.to)
            if message.cc:
                msg["Cc"] = ", ".join(message.cc)

            msg.attach(MIMEText(message.body_text, "plain"))
            if message.body_html:
                msg.attach(MIMEText(message.body_html, "html"))

            start = time.monotonic()
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(self.host, self.port, context=context) as server:
                server.login(self.username, self.password)
                server.sendmail(self.from_addr, message.to, msg.as_string())
            duration_ms = (time.monotonic() - start) * 1000

            logger.info("[EMAIL] Sent to %d recipient(s) in %.1f ms", len(message.to), duration_ms)
            return IntegrationResult(success=True, duration_ms=duration_ms)
        except Exception as exc:
            logger.error("[EMAIL] Send failed: %s", exc)
            return IntegrationResult(success=False, error=str(exc))


email_adapter = EmailAdapter()

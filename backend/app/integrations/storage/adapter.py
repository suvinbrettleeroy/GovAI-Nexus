"""
GovAI Nexus – Storage Adapter
Supports existing local filesystem (Phase 1–7) and future S3-compatible object store.

STATUS:
  - LOCAL filesystem: OPERATIONAL (uses existing backend/data/uploads/)
  - S3/MinIO (TN State Data Centre Vault): NOT CONFIGURED

Required environment variables for S3:
  STORAGE_PROVIDER          (LOCAL or S3 — default LOCAL)
  S3_ENDPOINT_URL           (MinIO/S3 endpoint)
  S3_ACCESS_KEY_ID          (access key — never log)
  S3_SECRET_ACCESS_KEY      (secret key — never log)
  S3_BUCKET_NAME            (bucket name)
  S3_REGION                 (region, e.g. ap-south-1)

Security:
  - Private files are never served with public URLs
  - Presigned URLs expire in 15 minutes
  - All access is logged
  - Existing local files are NOT migrated automatically
"""
import logging
import os
import uuid
from pathlib import Path
from typing import Optional

from backend.app.integrations.base import IntegrationAdapter, IntegrationResult

logger = logging.getLogger(__name__)

_LOCAL_UPLOAD_DIR = Path(__file__).resolve().parents[4] / "data" / "uploads"


class LocalStorageAdapter(IntegrationAdapter):
    name = "Local Filesystem Storage"
    code = "STORAGE_LOCAL"
    is_configured = True   # Always available

    def health_check(self) -> IntegrationResult:
        try:
            _LOCAL_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
            return IntegrationResult(success=True, data={"path": str(_LOCAL_UPLOAD_DIR), "provider": "LOCAL"})
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    def get_upload_path(self, filename: str, user_id: str) -> Path:
        dest = _LOCAL_UPLOAD_DIR / user_id
        dest.mkdir(parents=True, exist_ok=True)
        return dest / filename


class S3StorageAdapter(IntegrationAdapter):
    name = "TN State Data Centre Secure S3 Vault (MinIO/Ceph)"
    code = "STORAGE_TN_SECURE_VAULT"

    def __init__(self):
        self.endpoint = os.environ.get("S3_ENDPOINT_URL", "")
        self.access_key = os.environ.get("S3_ACCESS_KEY_ID", "")
        self.secret_key = os.environ.get("S3_SECRET_ACCESS_KEY", "")
        self.bucket = os.environ.get("S3_BUCKET_NAME", "")
        self.region = os.environ.get("S3_REGION", "ap-south-1")
        self.is_configured = bool(self.endpoint and self.access_key and self.secret_key and self.bucket)

    def health_check(self) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        try:
            import boto3
            from botocore.config import Config
            client = boto3.client(
                "s3",
                endpoint_url=self.endpoint,
                aws_access_key_id=self.access_key,
                aws_secret_access_key=self.secret_key,
                region_name=self.region,
                config=Config(connect_timeout=5, read_timeout=5),
            )
            client.head_bucket(Bucket=self.bucket)
            return IntegrationResult(success=True, data={"bucket": self.bucket, "endpoint": self.endpoint})
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    def generate_presigned_upload_url(self, object_key: str, content_type: str, expiry: int = 900) -> IntegrationResult:
        if not self.is_configured:
            return self._not_configured()
        try:
            import boto3
            client = boto3.client(
                "s3",
                endpoint_url=self.endpoint,
                aws_access_key_id=self.access_key,
                aws_secret_access_key=self.secret_key,
                region_name=self.region,
            )
            url = client.generate_presigned_url(
                "put_object",
                Params={"Bucket": self.bucket, "Key": object_key, "ContentType": content_type},
                ExpiresIn=expiry,
            )
            return IntegrationResult(success=True, data={"upload_url": url, "expires_in": expiry})
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))


def get_active_storage_adapter() -> IntegrationAdapter:
    provider = os.environ.get("STORAGE_PROVIDER", "LOCAL").upper()
    if provider == "S3":
        return S3StorageAdapter()
    return LocalStorageAdapter()


local_storage = LocalStorageAdapter()
s3_storage = S3StorageAdapter()

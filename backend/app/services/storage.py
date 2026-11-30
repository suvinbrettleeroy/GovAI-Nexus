"""
GovAI Nexus - Private File Storage Service
Stores files in a private filesystem directory outside the web-serving path.
Server-generated UUID filenames are used for storage; original filenames
are retained only as sanitized metadata in the database.

Design:
  - StorageService is an interface so S3-compatible object storage can be
    plugged in later without changing business logic.
  - Files are NEVER accessible via public static routes.
  - Path traversal is prevented by resolving all paths under the storage root.

Storage layout:
    backend/data/uploads/
        {year}/{month}/
            {uuid}.{ext}

Usage:
    service = LocalStorageService()
    storage_key = await service.save(content_bytes, extension="pdf")
    abs_path    = service.abs_path(storage_key)
    await service.delete(storage_key)
"""
import abc
import os
import pathlib
import uuid
from datetime import datetime
from typing import Optional

from backend.app.core.config import settings


class StorageService(abc.ABC):
    """Interface for private document storage."""

    @abc.abstractmethod
    async def save(self, content: bytes, extension: str) -> str:
        """Persist content and return an opaque storage key."""

    @abc.abstractmethod
    def abs_path(self, storage_key: str) -> str:
        """Return the absolute filesystem path for a storage key."""

    @abc.abstractmethod
    async def delete(self, storage_key: str) -> None:
        """Delete the file identified by storage_key."""

    @abc.abstractmethod
    def exists(self, storage_key: str) -> bool:
        """Return True if the file exists in storage."""


class LocalStorageService(StorageService):
    """
    Local-filesystem implementation.
    Root is settings.UPLOAD_DIR, resolved to an absolute path at startup.
    """

    def __init__(self, root: Optional[str] = None):
        raw = root or settings.UPLOAD_DIR
        # Resolve relative to the project root (cwd when server starts)
        self._root = pathlib.Path(raw).resolve()
        self._root.mkdir(parents=True, exist_ok=True)

    def _safe_path(self, storage_key: str) -> pathlib.Path:
        """
        Resolves storage_key under _root and validates no path traversal.
        storage_key format: YYYY/MM/uuid.ext
        """
        resolved = (self._root / storage_key).resolve()
        # Ensure the resolved path is still inside the storage root
        if not str(resolved).startswith(str(self._root)):
            raise ValueError(f"Path traversal detected in storage key: {storage_key!r}")
        return resolved

    async def save(self, content: bytes, extension: str) -> str:
        now = datetime.utcnow()
        sub = f"{now.year}/{now.month:02d}"
        directory = self._root / sub
        directory.mkdir(parents=True, exist_ok=True)

        filename = f"{uuid.uuid4().hex}.{extension}"
        storage_key = f"{sub}/{filename}"
        dest = self._root / storage_key

        # Write atomically via a temp file in the same directory
        tmp = dest.with_suffix(".tmp")
        try:
            tmp.write_bytes(content)
            tmp.rename(dest)
        except Exception:
            tmp.unlink(missing_ok=True)
            raise

        return storage_key

    def abs_path(self, storage_key: str) -> str:
        return str(self._safe_path(storage_key))

    async def delete(self, storage_key: str) -> None:
        path = self._safe_path(storage_key)
        if path.exists():
            path.unlink()

    def exists(self, storage_key: str) -> bool:
        try:
            return self._safe_path(storage_key).exists()
        except ValueError:
            return False


# Module-level singleton — replace with S3StorageService for cloud deployments
_storage: Optional[LocalStorageService] = None


def get_storage() -> LocalStorageService:
    global _storage
    if _storage is None:
        _storage = LocalStorageService()
    return _storage

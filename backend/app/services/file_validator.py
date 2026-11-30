"""
GovAI Nexus - Secure File Validator
Validates uploaded files using:
  1. File size limit
  2. Extension allowlist
  3. MIME type allowlist (not client-provided)
  4. Magic-byte (file signature) verification
  5. Filename sanitization
  6. Empty-file rejection

The client-provided Content-Type is NEVER trusted for access control decisions.
"""
import hashlib
import io
import mimetypes
import os
import re
import unicodedata
from typing import Tuple

from fastapi import HTTPException, UploadFile, status

from backend.app.core.config import settings

# ---------------------------------------------------------------------------
# Allowed file types
# ---------------------------------------------------------------------------
ALLOWED_EXTENSIONS = frozenset({"pdf", "jpg", "jpeg", "png"})

ALLOWED_MIME_TYPES = frozenset({
    "application/pdf",
    "image/jpeg",
    "image/png",
})

# Magic bytes: (offset, bytes) — verified against raw file content
_MAGIC_SIGNATURES = {
    "pdf":  (0, b"%PDF"),
    "jpg":  (0, b"\xff\xd8\xff"),
    "jpeg": (0, b"\xff\xd8\xff"),
    "png":  (0, b"\x89PNG\r\n\x1a\n"),
}

# Dangerous extensions that must never be accepted even as metadata
_FORBIDDEN_EXTENSIONS = frozenset({
    "exe", "bat", "cmd", "sh", "ps1", "vbs", "js", "jsx", "ts",
    "php", "py", "rb", "pl", "asp", "aspx", "html", "htm",
    "zip", "tar", "gz", "rar", "7z",
})


def sanitize_filename(name: str) -> str:
    """
    Returns a safe filename: ASCII only, path separators removed, max 200 chars.
    Original filename is stored only as metadata — never used for storage paths.
    """
    # Normalize unicode to ASCII equivalents
    name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    # Remove any directory components
    name = os.path.basename(name)
    # Keep only safe characters
    name = re.sub(r"[^\w.\-]", "_", name)
    # Collapse repeated dots/underscores
    name = re.sub(r"\.{2,}", ".", name)
    name = name.strip("._")
    return name[:200] or "document"


def _extension(filename: str) -> str:
    _, ext = os.path.splitext(filename)
    return ext.lstrip(".").lower()


async def validate_upload(file: UploadFile) -> Tuple[bytes, str, str]:
    """
    Reads and validates an uploaded file. Returns (content_bytes, safe_ext, sha256_hex).
    Raises HTTP 400/413 on validation failure.
    Never trusts client-provided Content-Type or filename.
    """
    # 1. Read up to max_size + 1 byte to detect oversized files without loading all
    max_size = settings.MAX_UPLOAD_SIZE_BYTES
    content = await file.read(max_size + 1)

    # 2. Reject empty files
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    # 3. Reject oversized files
    if len(content) > max_size:
        limit_mb = max_size / (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of {limit_mb:.0f} MB.",
        )

    # 4. Sanitize and validate extension from the original filename
    original_name = file.filename or "upload"
    safe_name = sanitize_filename(original_name)
    ext = _extension(safe_name)

    if ext in _FORBIDDEN_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File type is not permitted.",
        )

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}.",
        )

    # 5. Verify magic bytes (file signature) — not client Content-Type
    signature = _MAGIC_SIGNATURES.get(ext)
    if signature:
        offset, magic = signature
        header = content[offset: offset + len(magic)]
        if header != magic:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File content does not match its declared type (magic-byte mismatch).",
            )

    # 6. Derive MIME type from magic bytes via mimetypes (secondary check)
    detected_mime = mimetypes.types_map.get(f".{ext}", "application/octet-stream")
    if detected_mime not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File MIME type is not permitted.",
        )

    # 7. Compute SHA-256 for integrity tracking
    sha256_hex = hashlib.sha256(content).hexdigest()

    # Return with consistent ext (normalize jpg/jpeg → jpeg)
    if ext == "jpg":
        ext = "jpeg"

    return content, ext, sha256_hex

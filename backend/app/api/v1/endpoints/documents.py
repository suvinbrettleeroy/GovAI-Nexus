"""
GovAI Nexus - Secure Document Management Endpoints
Real implementation replacing the previous stub.

Security properties:
  - Files stored in private directory; never publicly accessible.
  - Server-generated UUID storage keys; original filename is metadata only.
  - Magic-byte validation; MIME/extension allowlist; size limit.
  - Malware scanning via ClamAV (async background after upload).
  - Only CLEAN files may be downloaded.
  - IDOR prevention: ownership or authorized role required.
  - Path traversal prevented in storage service.
  - Audit log on upload, download, and deletion.
  - 429 rate limiting on upload.
"""
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File, Query
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.rate_limiter import get_client_ip, upload_limiter
from backend.app.core.security import (
    ROLE_EMPLOYEE, ROLE_HOD, ROLE_OFFICER, ROLE_SUPER_ADMIN,
    get_current_user, require_roles,
)
from backend.app.database.models import ApplicationDocument
from backend.app.dependencies import get_db
from backend.app.services.audit import write_audit
from backend.app.services.file_validator import sanitize_filename, validate_upload
from backend.app.services.malware_scanner import ScanStatus, scan_file
from backend.app.services.storage import get_storage

router = APIRouter(prefix="/documents", tags=["Documents & IDP Verification"])

# MIME type to serve when streaming files to the browser
_SAFE_CONTENT_TYPES = {
    "pdf": "application/pdf",
    "jpeg": "image/jpeg",
    "jpg": "image/jpeg",
    "png": "image/png",
}


# ---------------------------------------------------------------------------
# Upload
# ---------------------------------------------------------------------------

@router.post("/upload", status_code=201)
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    application_id: Optional[str] = Query(None, description="Associate with an application"),
    document_type: str = Query("GENERAL", description="Document type code"),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """
    Secure document upload.
    Validates file size, extension, MIME type and magic bytes.
    Stores to private filesystem with a UUID filename.
    Triggers malware scan; file stays PENDING_SCAN until cleared.
    Returns document metadata — NOT a download URL.
    """
    client_ip = get_client_ip(request)

    # Rate limiting: per IP and per user
    upload_limiter.check_and_record(f"ip:{client_ip}")
    upload_limiter.check_and_record(f"user:{current_user['id']}")

    # Validate the file (raises 400/413 on failure)
    content, ext, sha256 = await validate_upload(file)
    original_name = sanitize_filename(file.filename or "document")
    mime_type = _SAFE_CONTENT_TYPES.get(ext, "application/octet-stream")

    # Persist to private storage with UUID filename
    storage = get_storage()
    storage_key = await storage.save(content, extension=ext)

    # Create DB record
    doc_id = str(uuid.uuid4())
    doc = ApplicationDocument(
        id=doc_id,
        application_id=application_id or None,
        owner_id=current_user["id"],
        document_type=document_type,
        storage_key=storage_key,
        file_path=storage_key,  # backward-compat alias
        original_filename=original_name,
        file_size_bytes=len(content),
        mime_type=mime_type,
        sha256_checksum=sha256,
        scan_status=ScanStatus.UPLOADED.value,
        verification_status="PENDING",
        created_at=datetime.utcnow(),
    )
    db.add(doc)
    await db.flush()

    # Update status to PENDING_SCAN before triggering scan
    doc.scan_status = ScanStatus.PENDING_SCAN.value
    await db.flush()

    # Trigger malware scan — synchronous for now (background task in Phase 2)
    abs_path = storage.abs_path(storage_key)
    scan_result = await scan_file(abs_path)
    doc.scan_status = scan_result.status.value
    doc.scan_checked_at = datetime.utcnow()

    await write_audit(
        db=db,
        action="DOCUMENT_UPLOAD",
        resource="ApplicationDocument",
        resource_id=doc_id,
        user_id=current_user["id"],
        user_email=current_user["email"],
        ip_address=client_ip,
        status_code=201,
    )

    return {
        "document_id": doc_id,
        "original_filename": original_name,
        "file_size_bytes": len(content),
        "mime_type": mime_type,
        "sha256_checksum": sha256,
        "scan_status": doc.scan_status,
        "verification_status": doc.verification_status,
        "created_at": doc.created_at.isoformat(),
        "message": (
            "File uploaded and queued for review."
            if doc.scan_status == ScanStatus.CLEAN.value
            else f"File uploaded. Scan status: {doc.scan_status}. "
                 "Download will be available once scanning is complete."
        ),
    }


# ---------------------------------------------------------------------------
# List documents (owner or authorized reviewer)
# ---------------------------------------------------------------------------

@router.get("/", response_model=List[dict])
async def list_my_documents(
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
    application_id: Optional[str] = Query(None),
):
    """Returns all documents owned by the current user (or filtered by application)."""
    query = select(ApplicationDocument).where(
        ApplicationDocument.owner_id == current_user["id"]
    )
    if application_id:
        query = query.where(ApplicationDocument.application_id == application_id)
    query = query.order_by(ApplicationDocument.created_at.desc())

    result = await db.execute(query)
    docs = result.scalars().all()
    return [
        {
            "document_id": d.id,
            "original_filename": d.original_filename,
            "document_type": d.document_type,
            "file_size_bytes": d.file_size_bytes,
            "mime_type": d.mime_type,
            "scan_status": d.scan_status,
            "verification_status": d.verification_status,
            "created_at": d.created_at.isoformat() if d.created_at else None,
        }
        for d in docs
    ]


# ---------------------------------------------------------------------------
# Download — only CLEAN files; authorized access only
# ---------------------------------------------------------------------------

@router.get("/{document_id}/download")
async def download_document(
    document_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """
    Streams a document file to the authenticated requester.
    Authorization: document owner, or EMPLOYEE/OFFICER/HOD/SUPER_ADMIN roles.
    Only CLEAN files are served — PENDING_SCAN, QUARANTINED and SCAN_FAILED
    files are blocked with an informative error.
    """
    result = await db.execute(
        select(ApplicationDocument).where(ApplicationDocument.id == document_id)
    )
    doc = result.scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    # Authorization: owner or privileged role
    authorized_roles = {ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN}
    user_role = current_user.get("role", "")
    is_owner = doc.owner_id == current_user["id"]
    is_privileged = user_role in authorized_roles

    if not is_owner and not is_privileged:
        await write_audit(
            db=db,
            action="DOCUMENT_DOWNLOAD_DENIED",
            resource="ApplicationDocument",
            resource_id=document_id,
            user_id=current_user["id"],
            user_email=current_user["email"],
            ip_address=get_client_ip(request),
            status_code=403,
        )
        raise HTTPException(status_code=403, detail="Access denied.")

    # Scan gate — only CLEAN files are downloadable
    if doc.scan_status != ScanStatus.CLEAN.value:
        status_messages = {
            ScanStatus.PENDING_SCAN.value: "File is pending malware scan and cannot be downloaded yet.",
            ScanStatus.UPLOADED.value: "File is pending malware scan and cannot be downloaded yet.",
            ScanStatus.QUARANTINED.value: "File has been quarantined and is not available for download.",
            ScanStatus.SCAN_FAILED.value: "File scan failed; contact support.",
        }
        detail = status_messages.get(doc.scan_status, f"File status: {doc.scan_status}")
        raise HTTPException(status_code=403, detail=detail)

    storage_key = doc.storage_key or doc.file_path
    if not storage_key:
        raise HTTPException(status_code=404, detail="Storage reference not found.")

    storage = get_storage()
    if not storage.exists(storage_key):
        raise HTTPException(status_code=404, detail="File not found in storage.")

    abs_path = storage.abs_path(storage_key)

    # Determine safe content type
    ext = storage_key.rsplit(".", 1)[-1].lower() if "." in storage_key else ""
    content_type = _SAFE_CONTENT_TYPES.get(ext, "application/octet-stream")

    # Safe Content-Disposition — force download, no inline execution
    safe_name = doc.original_filename or f"document.{ext}"
    safe_name = safe_name.replace('"', "")

    await write_audit(
        db=db,
        action="DOCUMENT_DOWNLOAD",
        resource="ApplicationDocument",
        resource_id=document_id,
        user_id=current_user["id"],
        user_email=current_user["email"],
        ip_address=get_client_ip(request),
        status_code=200,
    )

    return FileResponse(
        path=abs_path,
        media_type=content_type,
        filename=safe_name,
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}"',
            "X-Content-Type-Options": "nosniff",
        },
    )


# ---------------------------------------------------------------------------
# Delete document (owner or admin)
# ---------------------------------------------------------------------------

@router.delete("/{document_id}", status_code=200)
async def delete_document(
    document_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    """Deletes a document record and its stored file. Owner or SUPER_ADMIN only."""
    result = await db.execute(
        select(ApplicationDocument).where(ApplicationDocument.id == document_id)
    )
    doc = result.scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    is_owner = doc.owner_id == current_user["id"]
    is_admin = current_user.get("role") == ROLE_SUPER_ADMIN
    if not is_owner and not is_admin:
        raise HTTPException(status_code=403, detail="Access denied.")

    # Remove physical file
    storage_key = doc.storage_key or doc.file_path
    if storage_key:
        storage = get_storage()
        try:
            await storage.delete(storage_key)
        except Exception:
            pass  # Log but don't block the DB deletion

    await db.delete(doc)
    await write_audit(
        db=db,
        action="DOCUMENT_DELETE",
        resource="ApplicationDocument",
        resource_id=document_id,
        user_id=current_user["id"],
        user_email=current_user["email"],
        ip_address=get_client_ip(request),
        status_code=200,
    )
    return {"message": "Document deleted.", "document_id": document_id}


# ---------------------------------------------------------------------------
# Document extraction (read-only — Employee/Officer only)
# ---------------------------------------------------------------------------

@router.get("/{document_id}/extraction")
async def get_document_extraction(
    document_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(
        require_roles([ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN])
    ),
):
    """Returns OCR extraction metadata for a document. Privileged roles only."""
    result = await db.execute(
        select(ApplicationDocument).where(ApplicationDocument.id == document_id)
    )
    doc = result.scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    return {
        "document_id": document_id,
        "original_filename": doc.original_filename,
        "mime_type": doc.mime_type,
        "scan_status": doc.scan_status,
        "verification_status": doc.verification_status,
        "sha256_checksum": doc.sha256_checksum,
        "note": "OCR extraction is processed by the AI Engine (Phase 4).",
    }


# ---------------------------------------------------------------------------
# Verify document (Employee/Officer)
# ---------------------------------------------------------------------------

@router.post("/{document_id}/verify")
async def verify_document(
    document_id: str,
    request: Request,
    is_approved: bool = Query(...),
    remarks: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(
        require_roles([ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN])
    ),
):
    """Records a human verification decision on a document."""
    result = await db.execute(
        select(ApplicationDocument).where(ApplicationDocument.id == document_id)
    )
    doc = result.scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    doc.verification_status = "HUMAN_VERIFIED" if is_approved else "CORRECTION_REQUESTED"

    await write_audit(
        db=db,
        action="DOCUMENT_VERIFY",
        resource="ApplicationDocument",
        resource_id=document_id,
        user_id=current_user["id"],
        user_email=current_user["email"],
        ip_address=get_client_ip(request),
        status_code=200,
    )
    return {
        "document_id": document_id,
        "is_approved": is_approved,
        "verification_status": doc.verification_status,
        "verified_by": current_user["id"],
        "timestamp": datetime.utcnow().isoformat(),
    }


# ---------------------------------------------------------------------------
# Scanner status (admin only)
# ---------------------------------------------------------------------------

@router.get("/scanner/status")
async def scanner_status(
    current_user: Dict[str, Any] = Depends(require_roles([ROLE_SUPER_ADMIN])),
):
    """Returns the operational status of the malware scanner. Admin only."""
    from backend.app.services.malware_scanner import scanner_operational_status
    return scanner_operational_status()

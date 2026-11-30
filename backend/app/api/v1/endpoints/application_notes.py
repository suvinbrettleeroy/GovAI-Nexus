"""
GovAI Nexus - Application Internal Notes (Phase 4)
Employee caseworker notes attached to a service application.
Citizens cannot see internal notes (is_internal=True).
"""
import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.app.database.session import get_db
from backend.app.database.models import ServiceApplication, ApplicationNote
from backend.app.core.security import (
    get_current_user, require_roles,
    ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN
)

router = APIRouter(prefix="/application-notes", tags=["Application Notes"])

EMPLOYEE_ROLES = [ROLE_EMPLOYEE, ROLE_OFFICER, ROLE_HOD, ROLE_SUPER_ADMIN]


class NoteCreateRequest(BaseModel):
    application_id: str
    content: str
    is_internal: bool = True


class NoteResponse(BaseModel):
    id: str
    application_id: str
    author_name: Optional[str] = None
    content: str
    is_internal: bool
    created_at: datetime


@router.get("/{application_id}", response_model=List[NoteResponse])
async def list_notes(
    application_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(EMPLOYEE_ROLES)),
):
    """Returns internal notes for an application (employee-only)."""
    app = await db.get(ServiceApplication, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    rows = (await db.execute(
        select(ApplicationNote)
        .where(ApplicationNote.application_id == application_id)
        .order_by(ApplicationNote.created_at.desc())
    )).scalars().all()

    return [NoteResponse(
        id=n.id,
        application_id=n.application_id,
        author_name=n.author_name,
        content=n.content,
        is_internal=n.is_internal,
        created_at=n.created_at,
    ) for n in rows]


@router.post("", response_model=NoteResponse, status_code=201)
async def create_note(
    payload: NoteCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(EMPLOYEE_ROLES)),
):
    """Adds an internal note to an application."""
    app = await db.get(ServiceApplication, payload.application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found.")

    note = ApplicationNote(
        id=str(uuid.uuid4()),
        application_id=payload.application_id,
        author_user_id=current_user["id"],
        author_name=current_user.get("email", ""),
        content=payload.content,
        is_internal=payload.is_internal,
        created_at=datetime.utcnow(),
    )
    db.add(note)
    return NoteResponse(
        id=note.id,
        application_id=note.application_id,
        author_name=note.author_name,
        content=note.content,
        is_internal=note.is_internal,
        created_at=note.created_at,
    )


@router.delete("/{note_id}", status_code=204)
async def delete_note(
    note_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict[str, Any] = Depends(require_roles(EMPLOYEE_ROLES)),
):
    """Deletes a note. Authors can delete their own; SUPER_ADMIN can delete any."""
    note = await db.get(ApplicationNote, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    if (note.author_user_id != current_user["id"]
            and current_user.get("role") != ROLE_SUPER_ADMIN):
        raise HTTPException(status_code=403, detail="Access denied.")
    await db.delete(note)

"""
GovAI Nexus - Unified Catalogue Endpoints (Phase 9)

Search across every catalogue in one call, generate a document checklist for an
application, and expose the official sources the catalogue is maintained against.

Read endpoints are public: they expose only published government reference data,
never citizen records.
"""
import re
from typing import List, Optional, Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.database.session import get_db
from backend.app.database.models import (
    GovernmentScheme, GovernmentService, ServiceRequirement, ServiceApplication,
    DocumentMaster, LicenceMaster, Department, OfficialSourceRegistry,
)

router = APIRouter(tags=["Catalogue"])

EntityType = Literal["scheme", "service", "document", "licence"]


# ---------------------------------------------------------------------------
# Unified search
# ---------------------------------------------------------------------------
class CatalogueHit(BaseModel):
    id: str
    entity_type: EntityType
    code: Optional[str] = None
    title_en: str
    title_ta: Optional[str] = None
    category: Optional[str] = None
    summary: Optional[str] = None
    authority: Optional[str] = None
    # STATE / CENTRAL / JOINT — only meaningful for schemes.
    classification: Optional[str] = None
    official_url: Optional[str] = None
    # VERIFIED means cross-checked against the issuing department.
    verification_status: str


class CatalogueSearchResponse(BaseModel):
    query: Optional[str]
    total: int
    counts_by_type: dict
    results: List[CatalogueHit]
    # Catalogue rows are a taxonomy, not a certified register.
    disclaimer: str


_DISCLAIMER = (
    "Catalogue entries are a reference taxonomy. Availability, eligibility, fees and "
    "required documents must be verified against the responsible department before "
    "applying. Entries marked UNVERIFIED have not yet been cross-checked."
)


@router.get("/catalogue/search", response_model=CatalogueSearchResponse)
async def search_catalogue(
    q: Optional[str] = Query(None, description="Free text; matches English and Tamil names and codes"),
    types: Optional[str] = Query(None, description="Comma separated: scheme,service,document,licence"),
    category: Optional[str] = Query(None),
    classification: Optional[str] = Query(None, description="STATE, CENTRAL or JOINT (schemes only)"),
    verification_status: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    """Search schemes, services, documents and licences together.

    Tamil and English both match, so a citizen can search either language.
    """
    wanted = {t.strip().lower() for t in types.split(",")} if types else {
        "scheme", "service", "document", "licence"
    }
    like = f"%{q.lower()}%" if q else None
    vs = verification_status.upper() if verification_status else None
    hits: List[CatalogueHit] = []

    if "scheme" in wanted:
        stmt = select(GovernmentScheme).where(GovernmentScheme.is_active == True)
        if like is not None:
            stmt = stmt.where(or_(
                GovernmentScheme.title_en.ilike(like),
                GovernmentScheme.title_ta.ilike(like),
                GovernmentScheme.benefit_summary_en.ilike(like),
            ))
        if category:
            stmt = stmt.where(GovernmentScheme.category == category)
        if classification:
            stmt = stmt.where(GovernmentScheme.classification == classification.upper())
        if vs:
            stmt = stmt.where(GovernmentScheme.verification_status == vs)
        for s in (await db.execute(stmt.limit(limit))).scalars().all():
            hits.append(CatalogueHit(
                id=s.id, entity_type="scheme", title_en=s.title_en, title_ta=s.title_ta,
                category=s.category, summary=s.benefit_summary_en,
                authority=s.source_authority, classification=s.classification,
                official_url=s.application_url, verification_status=s.verification_status,
            ))

    if "service" in wanted:
        stmt = select(GovernmentService).where(GovernmentService.is_active == True)
        if like is not None:
            stmt = stmt.where(or_(
                GovernmentService.title_en.ilike(like),
                GovernmentService.title_ta.ilike(like),
                GovernmentService.description_en.ilike(like),
            ))
        if category:
            stmt = stmt.where(GovernmentService.category == category)
        if vs:
            stmt = stmt.where(GovernmentService.verification_status == vs)
        for s in (await db.execute(stmt.limit(limit))).scalars().all():
            hits.append(CatalogueHit(
                id=s.id, entity_type="service", title_en=s.title_en, title_ta=s.title_ta,
                category=s.category, summary=s.description_en,
                verification_status=getattr(s, "verification_status", "UNVERIFIED"),
            ))

    if "document" in wanted:
        stmt = select(DocumentMaster).where(DocumentMaster.is_active == True)
        if like is not None:
            stmt = stmt.where(or_(
                DocumentMaster.name_en.ilike(like),
                DocumentMaster.name_ta.ilike(like),
                DocumentMaster.code.ilike(like),
                DocumentMaster.description_en.ilike(like),
            ))
        if category:
            stmt = stmt.where(DocumentMaster.category == category)
        if vs:
            stmt = stmt.where(DocumentMaster.verification_status == vs)
        for d in (await db.execute(stmt.limit(limit))).scalars().all():
            hits.append(CatalogueHit(
                id=d.id, entity_type="document", code=d.code, title_en=d.name_en,
                title_ta=d.name_ta, category=d.category, summary=d.description_en,
                authority=d.issuing_authority, official_url=d.official_url,
                verification_status=d.verification_status,
            ))

    if "licence" in wanted:
        stmt = select(LicenceMaster).where(LicenceMaster.is_active == True)
        if like is not None:
            stmt = stmt.where(or_(
                LicenceMaster.name_en.ilike(like),
                LicenceMaster.name_ta.ilike(like),
                LicenceMaster.code.ilike(like),
                LicenceMaster.description_en.ilike(like),
            ))
        if category:
            stmt = stmt.where(LicenceMaster.category == category)
        if vs:
            stmt = stmt.where(LicenceMaster.verification_status == vs)
        for l in (await db.execute(stmt.limit(limit))).scalars().all():
            hits.append(CatalogueHit(
                id=l.id, entity_type="licence", code=l.code, title_en=l.name_en,
                title_ta=l.name_ta, category=l.category, summary=l.description_en,
                authority=l.issuing_authority, official_url=l.official_info_url,
                verification_status=l.verification_status,
            ))

    counts: dict = {}
    for h in hits:
        counts[h.entity_type] = counts.get(h.entity_type, 0) + 1

    return CatalogueSearchResponse(
        query=q, total=len(hits), counts_by_type=counts,
        results=hits[:limit], disclaimer=_DISCLAIMER,
    )


# ---------------------------------------------------------------------------
# Document checklist generator
# ---------------------------------------------------------------------------
class ChecklistItem(BaseModel):
    name: str
    is_mandatory: bool = True
    # Resolved against document_master where the required document is catalogued.
    document_id: Optional[str] = None
    document_code: Optional[str] = None
    name_ta: Optional[str] = None
    issuing_authority: Optional[str] = None
    how_to_obtain: Optional[str] = None
    catalogued: bool = False


class ChecklistResponse(BaseModel):
    entity_type: EntityType
    entity_id: str
    title_en: str
    title_ta: Optional[str] = None
    items: List[ChecklistItem]
    mandatory_count: int
    verification_status: str
    disclaimer: str


#: Words too generic to identify a document on their own.
_STOPWORDS = {
    "card", "certificate", "copy", "document", "documents", "proof", "the", "and",
    "for", "with", "linked", "active", "valid", "self", "attested", "recent", "any",
}

_PARENTHETICAL = re.compile(r"\(.*?\)")
_NON_WORD = re.compile(r"[^a-z0-9]+")


def _significant_tokens(text: str) -> set:
    return {
        t for t in _NON_WORD.split((text or "").lower())
        if len(t) > 2 and t not in _STOPWORDS
    }


def _best_match(raw_name: str, docs: List[DocumentMaster]) -> Optional[DocumentMaster]:
    """Resolve a free-text requirement to a catalogued document.

    Requirement strings are written for citizens ("Aadhaar Card linked with active
    bank account") while the catalogue stores formal names ("Aadhaar Card (UIDAI)"),
    so an exact match almost never fires. Containment catches the common case and
    token overlap handles reordered or abbreviated names.
    """
    raw = (raw_name or "").strip().lower()
    if not raw:
        return None

    raw_tokens = _significant_tokens(raw)
    best, best_score = None, 0.0

    for doc in docs:
        if doc.code and doc.code.lower() == raw:
            return doc

        name = doc.name_en.lower()
        # Compare against the full name and against the name without its qualifier:
        # the qualifier may carry the match ("… (Ration Card)") or obscure it
        # ("Aadhaar Card (UIDAI)" vs "Aadhaar Card linked with …").
        base = _PARENTHETICAL.sub("", name).strip()
        inner = " ".join(_PARENTHETICAL.findall(name)).strip("() ").lower()
        score = 0.0
        for variant in (base, name, inner):
            if variant and (variant in raw or raw in variant):
                score = 0.9
                break

        doc_tokens = _significant_tokens(doc.name_en)
        if raw_tokens and doc_tokens:
            overlap = len(raw_tokens & doc_tokens) / len(raw_tokens | doc_tokens)
            score = max(score, overlap)

        if score > best_score:
            best, best_score = doc, score

    return best if best_score >= 0.34 else None


def _build_item(raw_name: str, docs: List[DocumentMaster], mandatory: bool = True,
                name_ta: Optional[str] = None) -> ChecklistItem:
    """Build one checklist row, falling back to the raw name when uncatalogued."""
    cleaned = (raw_name or "").strip()
    item = ChecklistItem(name=cleaned, is_mandatory=mandatory, name_ta=name_ta)
    doc = _best_match(cleaned, docs)
    if doc:
        item.document_id = doc.id
        item.document_code = doc.code
        item.name_ta = name_ta or doc.name_ta
        item.issuing_authority = doc.issuing_authority
        item.how_to_obtain = doc.description_en
        item.catalogued = True
    return item


@router.get("/catalogue/checklist/{entity_type}/{entity_id}", response_model=ChecklistResponse)
async def generate_checklist(entity_type: EntityType, entity_id: str, db: AsyncSession = Depends(get_db)):
    """Build the document checklist for a scheme, service, licence or document."""
    items: List[ChecklistItem] = []
    docs = (await db.execute(
        select(DocumentMaster).where(DocumentMaster.is_active == True)
    )).scalars().all()

    if entity_type == "scheme":
        row = await db.get(GovernmentScheme, entity_id)
        if not row:
            raise HTTPException(status_code=404, detail="Scheme not found")
        items = [_build_item(n, docs) for n in (row.required_documents or [])]
        title_en, title_ta, vs = row.title_en, row.title_ta, row.verification_status

    elif entity_type == "licence":
        row = await db.get(LicenceMaster, entity_id)
        if not row:
            raise HTTPException(status_code=404, detail="Licence not found")
        items = [_build_item(n, docs) for n in (row.required_documents or [])]
        title_en, title_ta, vs = row.name_en, row.name_ta, row.verification_status

    elif entity_type == "service":
        row = await db.get(GovernmentService, entity_id)
        if not row:
            raise HTTPException(status_code=404, detail="Service not found")
        reqs = (await db.execute(
            select(ServiceRequirement).where(ServiceRequirement.service_id == entity_id)
        )).scalars().all()
        items = [
            _build_item(r.document_name_en, docs, bool(r.is_mandatory), r.document_name_ta)
            for r in reqs
        ]
        title_en, title_ta = row.title_en, row.title_ta
        vs = getattr(row, "verification_status", "UNVERIFIED")

    else:  # document
        row = await db.get(DocumentMaster, entity_id)
        if not row:
            raise HTTPException(status_code=404, detail="Document not found")
        items = [_build_item(n, docs) for n in (row.required_prerequisites or [])]
        title_en, title_ta, vs = row.name_en, row.name_ta, row.verification_status

    return ChecklistResponse(
        entity_type=entity_type, entity_id=entity_id,
        title_en=title_en, title_ta=title_ta, items=items,
        mandatory_count=sum(1 for i in items if i.is_mandatory),
        verification_status=vs, disclaimer=_DISCLAIMER,
    )


# ---------------------------------------------------------------------------
# Catalogue statistics + provenance
# ---------------------------------------------------------------------------
class CatalogueStats(BaseModel):
    schemes: dict
    services: dict
    documents: dict
    licences: dict
    departments: dict
    applications: dict
    official_sources: int
    disclaimer: str


@router.get("/catalogue/stats", response_model=CatalogueStats)
async def catalogue_stats(db: AsyncSession = Depends(get_db)):
    """Counts per catalogue, split by verification status."""
    async def _counts(model, status_col) -> dict:
        total = (await db.execute(
            select(func.count()).select_from(model).where(model.is_active == True)
        )).scalar_one()
        verified = (await db.execute(
            select(func.count()).select_from(model).where(
                model.is_active == True, status_col == "VERIFIED"
            )
        )).scalar_one()
        return {"total": total, "verified": verified, "unverified": total - verified}

    sources = (await db.execute(
        select(func.count()).select_from(OfficialSourceRegistry).where(
            OfficialSourceRegistry.is_active == True
        )
    )).scalar_one()

    svc_total = (await db.execute(
        select(func.count()).select_from(GovernmentService).where(GovernmentService.is_active == True)
    )).scalar_one()

    dept_total = (await db.execute(
        select(func.count()).select_from(Department).where(Department.is_active == True)
    )).scalar_one()

    app_total = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
    )).scalar_one()
    app_approved = (await db.execute(
        select(func.count()).select_from(ServiceApplication)
        .where(ServiceApplication.current_status.in_(["APPROVED", "COMPLETED"]))
    )).scalar_one()

    return CatalogueStats(
        schemes=await _counts(GovernmentScheme, GovernmentScheme.verification_status),
        services={"total": svc_total},
        documents=await _counts(DocumentMaster, DocumentMaster.verification_status),
        licences=await _counts(LicenceMaster, LicenceMaster.verification_status),
        departments={"total": dept_total},
        # Beneficiaries are approved/completed applications actually recorded here,
        # not a statewide projection.
        applications={"total": app_total, "approved": app_approved},
        official_sources=sources,
        disclaimer=_DISCLAIMER,
    )


class OfficialSourceResponse(BaseModel):
    id: str
    code: str
    name_en: str
    name_ta: Optional[str] = None
    source_type: str
    url: str
    owning_authority: str
    covers: Optional[str] = None
    jurisdiction: str
    last_checked_date: Optional[str] = None


@router.get("/catalogue/sources", response_model=List[OfficialSourceResponse])
async def list_official_sources(
    jurisdiction: Optional[str] = Query(None, description="STATE or CENTRAL"),
    db: AsyncSession = Depends(get_db),
):
    """The official portals this catalogue is maintained against."""
    stmt = select(OfficialSourceRegistry).where(OfficialSourceRegistry.is_active == True)
    if jurisdiction:
        stmt = stmt.where(OfficialSourceRegistry.jurisdiction == jurisdiction.upper())
    rows = (await db.execute(stmt)).scalars().all()
    return [
        OfficialSourceResponse(
            id=r.id, code=r.code, name_en=r.name_en, name_ta=r.name_ta,
            source_type=r.source_type, url=r.url, owning_authority=r.owning_authority,
            covers=r.covers, jurisdiction=r.jurisdiction,
            last_checked_date=r.last_checked_date,
        )
        for r in rows
    ]

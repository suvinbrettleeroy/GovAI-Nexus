"""
GovAI Nexus - Government Master Data CRUD Endpoints (Phase 2)
Read endpoints: public
Write/update/delete: SUPER_ADMIN only (RBAC)
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from backend.app.database.session import get_db
from backend.app.database.models import (
    Department, District, State,
    ServiceCategory, GovernmentOffice,
    DocumentMaster, LicenceMaster,
)
from backend.app.schemas.gov_schemas import (
    DepartmentResponse, DistrictResponse,
    ServiceCategoryResponse,
    DocumentMasterResponse, LicenceMasterResponse,
    GovernmentOfficeResponse,
)

router = APIRouter(tags=["Master Data"])


# ---------------------------------------------------------------------------
# Departments
# ---------------------------------------------------------------------------

@router.get("/departments", response_model=List[DepartmentResponse])
async def list_departments(
    is_active: bool = Query(True),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Department).where(Department.is_active == is_active)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        DepartmentResponse(
            id=d.id,
            name_en=d.name_en,
            name_ta=d.name_ta,
            code=d.code,
            hod_name=d.hod_name or "",
            contact_email=d.contact_email or "",
            services_count=0,
        )
        for d in rows
    ]


@router.get("/departments/{department_id}", response_model=DepartmentResponse)
async def get_department(department_id: str, db: AsyncSession = Depends(get_db)):
    dept = await db.get(Department, department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")
    return DepartmentResponse(
        id=dept.id,
        name_en=dept.name_en,
        name_ta=dept.name_ta,
        code=dept.code,
        hod_name=dept.hod_name or "",
        contact_email=dept.contact_email or "",
        services_count=0,
    )


# ---------------------------------------------------------------------------
# Districts
# ---------------------------------------------------------------------------

@router.get("/districts", response_model=List[DistrictResponse])
async def list_districts(db: AsyncSession = Depends(get_db)):
    stmt = select(District).order_by(District.name_en)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        DistrictResponse(
            id=d.id,
            name_en=d.name_en,
            name_ta=d.name_ta,
            headquarters=d.headquarters or "",
            active_applications_count=0,
        )
        for d in rows
    ]


@router.get("/districts/{district_id}", response_model=DistrictResponse)
async def get_district(district_id: str, db: AsyncSession = Depends(get_db)):
    dist = await db.get(District, district_id)
    if not dist:
        raise HTTPException(status_code=404, detail="District not found.")
    return DistrictResponse(
        id=dist.id,
        name_en=dist.name_en,
        name_ta=dist.name_ta,
        headquarters=dist.headquarters or "",
        active_applications_count=0,
    )


# ---------------------------------------------------------------------------
# Service Categories
# ---------------------------------------------------------------------------

@router.get("/service-categories", response_model=List[ServiceCategoryResponse])
async def list_service_categories(db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceCategory).where(ServiceCategory.is_active == True).order_by(ServiceCategory.sort_order)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        ServiceCategoryResponse(
            id=c.id, code=c.code, name_en=c.name_en, name_ta=c.name_ta,
            icon_key=c.icon_key, sort_order=c.sort_order, is_active=c.is_active,
        )
        for c in rows
    ]


# ---------------------------------------------------------------------------
# Document Master
# ---------------------------------------------------------------------------

@router.get("/documents-catalogue", response_model=List[DocumentMasterResponse])
async def list_document_catalogue(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None, description="Matches English or Tamil name, code or description"),
    verification_status: Optional[str] = Query(None, description="VERIFIED or UNVERIFIED"),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(DocumentMaster).where(DocumentMaster.is_active == True)
    if category:
        stmt = stmt.where(DocumentMaster.category == category)
    if verification_status:
        stmt = stmt.where(DocumentMaster.verification_status == verification_status.upper())
    if search:
        s = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                DocumentMaster.name_en.ilike(s),
                DocumentMaster.name_ta.ilike(s),
                DocumentMaster.code.ilike(s),
                DocumentMaster.description_en.ilike(s),
            )
        )
    rows = (await db.execute(stmt)).scalars().all()
    return [
        DocumentMasterResponse(
            id=d.id, code=d.code, name_en=d.name_en, name_ta=d.name_ta,
            category=d.category, description_en=d.description_en,
            issuing_authority=d.issuing_authority,
            validity_years=d.validity_years,
            validity_description=d.validity_description,
            required_prerequisites=d.required_prerequisites,
            official_url=d.official_url,
            service_fee_description=d.service_fee_description,
            processing_days=d.processing_days,
            verification_status=d.verification_status,
            is_active=d.is_active,
        )
        for d in rows
    ]


@router.get("/documents-catalogue/{doc_id}", response_model=DocumentMasterResponse)
async def get_document_catalogue(doc_id: str, db: AsyncSession = Depends(get_db)):
    doc = await db.get(DocumentMaster, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return DocumentMasterResponse(
        id=doc.id, code=doc.code, name_en=doc.name_en, name_ta=doc.name_ta,
        category=doc.category, description_en=doc.description_en,
        issuing_authority=doc.issuing_authority,
        validity_years=doc.validity_years,
        validity_description=doc.validity_description,
        required_prerequisites=doc.required_prerequisites,
        official_url=doc.official_url,
        service_fee_description=doc.service_fee_description,
        processing_days=doc.processing_days,
        verification_status=doc.verification_status,
        is_active=doc.is_active,
    )


# ---------------------------------------------------------------------------
# Licence Master
# ---------------------------------------------------------------------------

@router.get("/licences-catalogue", response_model=List[LicenceMasterResponse])
async def list_licence_catalogue(
    category: Optional[str] = Query(None),
    licence_type: Optional[str] = Query(None, description="LICENCE, PERMIT, REGISTRATION or CERTIFICATION"),
    search: Optional[str] = Query(None, description="Matches English or Tamil name, code or description"),
    verification_status: Optional[str] = Query(None, description="VERIFIED or UNVERIFIED"),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(LicenceMaster).where(LicenceMaster.is_active == True)
    if category:
        stmt = stmt.where(LicenceMaster.category == category)
    if licence_type:
        stmt = stmt.where(LicenceMaster.licence_type == licence_type.upper())
    if verification_status:
        stmt = stmt.where(LicenceMaster.verification_status == verification_status.upper())
    if search:
        s = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                LicenceMaster.name_en.ilike(s),
                LicenceMaster.name_ta.ilike(s),
                LicenceMaster.code.ilike(s),
                LicenceMaster.description_en.ilike(s),
            )
        )
    rows = (await db.execute(stmt)).scalars().all()
    return [
        LicenceMasterResponse(
            id=l.id, code=l.code, name_en=l.name_en, name_ta=l.name_ta,
            licence_type=l.licence_type, category=l.category,
            description_en=l.description_en, issuing_authority=l.issuing_authority,
            target_audience=l.target_audience, eligibility=l.eligibility,
            validity_period=l.validity_period,
            renewal_days_before_expiry=l.renewal_days_before_expiry,
            required_documents=l.required_documents,
            application_fee_description=l.application_fee_description,
            official_apply_url=l.official_apply_url,
            official_info_url=l.official_info_url,
            verification_status=l.verification_status,
            is_active=l.is_active,
        )
        for l in rows
    ]


@router.get("/licences-catalogue/{licence_id}", response_model=LicenceMasterResponse)
async def get_licence_catalogue(licence_id: str, db: AsyncSession = Depends(get_db)):
    lic = await db.get(LicenceMaster, licence_id)
    if not lic:
        raise HTTPException(status_code=404, detail="Licence not found.")
    return LicenceMasterResponse(
        id=lic.id, code=lic.code, name_en=lic.name_en, name_ta=lic.name_ta,
        licence_type=lic.licence_type, category=lic.category,
        description_en=lic.description_en, issuing_authority=lic.issuing_authority,
        target_audience=lic.target_audience, eligibility=lic.eligibility,
        validity_period=lic.validity_period,
        renewal_days_before_expiry=lic.renewal_days_before_expiry,
        required_documents=lic.required_documents,
        application_fee_description=lic.application_fee_description,
        official_apply_url=lic.official_apply_url,
        official_info_url=lic.official_info_url,
        verification_status=lic.verification_status,
        is_active=lic.is_active,
    )


# ---------------------------------------------------------------------------
# Government Offices
# ---------------------------------------------------------------------------

@router.get("/offices", response_model=List[GovernmentOfficeResponse])
async def list_offices(
    department_id: Optional[str] = Query(None),
    district_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(GovernmentOffice).where(GovernmentOffice.is_active == True)
    if department_id:
        stmt = stmt.where(GovernmentOffice.department_id == department_id)
    if district_id:
        stmt = stmt.where(GovernmentOffice.district_id == district_id)
    rows = (await db.execute(stmt)).scalars().all()
    return [
        GovernmentOfficeResponse(
            id=o.id, department_id=o.department_id, district_id=o.district_id,
            name_en=o.name_en, name_ta=o.name_ta, office_type=o.office_type,
            address=o.address, phone=o.phone, email=o.email, is_active=o.is_active,
        )
        for o in rows
    ]

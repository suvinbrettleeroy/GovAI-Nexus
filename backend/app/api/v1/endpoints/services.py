"""
GovAI Nexus - Government Services & Schemes Endpoints (DB-backed, Phase 2)
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from backend.app.database.session import get_db
from backend.app.database.models import (
    GovernmentService, GovernmentScheme, Department, SchemeEligibility
)
from backend.app.schemas.gov_schemas import (
    GovernmentServiceResponse, GovernmentSchemeResponse,
    EligibilityCheckRequest, EligibilityCheckResponse,
    GovernmentServiceDetailResponse, GovernmentSchemeDetailResponse,
)

router = APIRouter(tags=["Services & Schemes"])


def _service_to_response(svc: GovernmentService, dept_name: str) -> GovernmentServiceResponse:
    return GovernmentServiceResponse(
        id=svc.id,
        department_id=svc.department_id,
        department_name=dept_name,
        title_en=svc.title_en,
        title_ta=svc.title_ta,
        category=svc.category,
        description_en=svc.description_en,
        description_ta=svc.description_ta,
        processing_time_days=svc.processing_time_days,
        service_fee=svc.service_fee,
        required_documents=[r.document_name_en for r in (svc.requirements or []) if r.is_mandatory],
        is_active=svc.is_active,
        eligibility_summary=svc.eligibility_summary,
        application_url=svc.application_url,
        source_authority=svc.source_authority,
        verification_status=svc.verification_status,
    )


def _scheme_to_response(sch: GovernmentScheme, dept_name: str) -> GovernmentSchemeResponse:
    return GovernmentSchemeResponse(
        id=sch.id,
        department_name=dept_name,
        title_en=sch.title_en,
        title_ta=sch.title_ta,
        category=sch.category,
        benefit_summary_en=sch.benefit_summary_en,
        benefit_summary_ta=sch.benefit_summary_ta,
        eligibility_criteria=[
            {"key": r.criteria_key, "operator": r.criteria_operator, "value": r.criteria_value}
            for r in (sch.eligibility_rules or [])
        ],
        deadline=None,
        target_group=sch.target_group or "All eligible residents",
        classification=sch.classification,
        financial_assistance=sch.financial_assistance,
        eligibility_summary=sch.eligibility_summary,
        application_url=sch.application_url,
        verification_status=sch.verification_status,
        source_authority=sch.source_authority,
    )


@router.get("/services", response_model=List[GovernmentServiceResponse])
async def list_services(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(GovernmentService, Department.name_en)
        .join(Department, GovernmentService.department_id == Department.id)
        .where(GovernmentService.is_active == True)
    )
    if category and category != "All":
        stmt = stmt.where(GovernmentService.category == category)
    if search:
        s = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                GovernmentService.title_en.ilike(s),
                GovernmentService.title_ta.ilike(s),
                GovernmentService.description_en.ilike(s),
            )
        )
    result = await db.execute(stmt)
    rows = result.all()
    out = []
    for svc, dept_name in rows:
        await db.refresh(svc, ["requirements"])
        out.append(_service_to_response(svc, dept_name))
    return out


@router.get("/services/{service_id}", response_model=GovernmentServiceDetailResponse)
async def get_service(service_id: str, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(GovernmentService, Department.name_en)
        .join(Department, GovernmentService.department_id == Department.id)
        .where(GovernmentService.id == service_id)
    )
    row = (await db.execute(stmt)).first()
    if not row:
        raise HTTPException(status_code=404, detail="Service not found.")
    svc, dept_name = row
    await db.refresh(svc, ["requirements"])
    return GovernmentServiceDetailResponse(
        id=svc.id,
        department_id=svc.department_id,
        department_name=dept_name,
        title_en=svc.title_en,
        title_ta=svc.title_ta,
        category=svc.category,
        description_en=svc.description_en,
        description_ta=svc.description_ta,
        processing_time_days=svc.processing_time_days,
        service_fee=svc.service_fee,
        required_documents=[r.document_name_en for r in svc.requirements if r.is_mandatory],
        all_documents=[
            {"name_en": r.document_name_en, "name_ta": r.document_name_ta, "mandatory": r.is_mandatory}
            for r in svc.requirements
        ],
        is_active=svc.is_active,
        eligibility_summary=svc.eligibility_summary,
        application_procedure=svc.application_procedure,
        application_url=svc.application_url,
        source_authority=svc.source_authority,
        verification_status=svc.verification_status,
        last_verified_date=svc.last_verified_date,
    )


@router.get("/schemes", response_model=List[GovernmentSchemeResponse])
async def list_schemes(
    category: Optional[str] = Query(None),
    classification: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(GovernmentScheme, Department.name_en)
        .join(Department, GovernmentScheme.department_id == Department.id)
        .where(GovernmentScheme.is_active == True)
    )
    if category and category != "All":
        stmt = stmt.where(GovernmentScheme.category == category)
    if classification:
        stmt = stmt.where(GovernmentScheme.classification == classification.upper())
    if search:
        s = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                GovernmentScheme.title_en.ilike(s),
                GovernmentScheme.title_ta.ilike(s),
                GovernmentScheme.benefit_summary_en.ilike(s),
            )
        )
    result = await db.execute(stmt)
    rows = result.all()
    out = []
    for sch, dept_name in rows:
        await db.refresh(sch, ["eligibility_rules"])
        out.append(_scheme_to_response(sch, dept_name))
    return out


@router.get("/schemes/{scheme_id}", response_model=GovernmentSchemeDetailResponse)
async def get_scheme(scheme_id: str, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(GovernmentScheme, Department.name_en)
        .join(Department, GovernmentScheme.department_id == Department.id)
        .where(GovernmentScheme.id == scheme_id)
    )
    row = (await db.execute(stmt)).first()
    if not row:
        raise HTTPException(status_code=404, detail="Scheme not found.")
    sch, dept_name = row
    await db.refresh(sch, ["eligibility_rules"])
    return GovernmentSchemeDetailResponse(
        id=sch.id,
        department_id=sch.department_id,
        department_name=dept_name,
        title_en=sch.title_en,
        title_ta=sch.title_ta,
        category=sch.category,
        benefit_summary_en=sch.benefit_summary_en,
        benefit_summary_ta=sch.benefit_summary_ta,
        eligibility_criteria=[
            {"key": r.criteria_key, "operator": r.criteria_operator, "value": r.criteria_value}
            for r in sch.eligibility_rules
        ],
        deadline=None,
        target_group=sch.target_group or "All eligible residents",
        classification=sch.classification,
        financial_assistance=sch.financial_assistance,
        eligibility_summary=sch.eligibility_summary,
        required_documents=sch.required_documents or [],
        application_procedure=sch.application_procedure,
        application_url=sch.application_url,
        government_order=sch.government_order,
        helpline_number=sch.helpline_number,
        verification_status=sch.verification_status,
        source_authority=sch.source_authority,
        last_verified_date=sch.last_verified_date,
        is_active=sch.is_active,
    )


@router.post("/schemes/check-eligibility", response_model=EligibilityCheckResponse)
async def check_eligibility(
    payload: EligibilityCheckRequest,
    db: AsyncSession = Depends(get_db),
):
    """Check demographic criteria against DB eligibility rules."""
    stmt = (
        select(GovernmentScheme, SchemeEligibility, Department.name_en)
        .join(Department, GovernmentScheme.department_id == Department.id)
        .outerjoin(SchemeEligibility, GovernmentScheme.id == SchemeEligibility.scheme_id)
        .where(GovernmentScheme.is_active == True)
    )
    rows = (await db.execute(stmt)).all()

    # Group by scheme
    schemes: dict = {}
    for sch, rule, dept_name in rows:
        if sch.id not in schemes:
            schemes[sch.id] = {"scheme": sch, "dept": dept_name, "rules": []}
        if rule is not None:
            schemes[sch.id]["rules"].append(rule)

    eligible = []
    citizen = {
        "gender": payload.gender.lower(),
        "max_annual_income": payload.annual_income_inr,
        "age": payload.age,
    }

    for sid, data in schemes.items():
        sch = data["scheme"]
        rules = data["rules"]
        if not rules:
            continue
        matched = True
        for rule in rules:
            k, op, v = rule.criteria_key, rule.criteria_operator, rule.criteria_value
            citizen_val = citizen.get(k)
            if citizen_val is None:
                continue
            if op == "eq" and str(citizen_val).lower() != v.lower():
                matched = False
                break
            elif op == "lte":
                try:
                    if float(citizen_val) > float(v):
                        matched = False
                        break
                except (ValueError, TypeError):
                    pass
            elif op == "gte":
                try:
                    if float(citizen_val) < float(v):
                        matched = False
                        break
                except (ValueError, TypeError):
                    pass
        if matched:
            eligible.append({
                "scheme_id": sch.id,
                "title_en": sch.title_en,
                "title_ta": sch.title_ta,
                "benefit": sch.financial_assistance or sch.benefit_summary_en[:100],
                "department": data["dept"],
                "match_confidence": 0.90,
            })

    return EligibilityCheckResponse(eligible_schemes=eligible)

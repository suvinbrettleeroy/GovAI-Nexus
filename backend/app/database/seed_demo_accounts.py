"""
Demo accounts backing the "Quick Demo Access" rail in the login modal.

These are demonstration logins, not real officials: the names are illustrative
and the accounts carry no privileged data. They exist so the five portals can be
opened without provisioning staff by hand. Idempotent — safe to re-run.
"""
import asyncio
import logging
import os
import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.core.security import hash_password
from backend.app.database.session import AsyncSessionLocal as async_session_factory
from backend.app.database.models import (
    User, CitizenProfile, EmployeeProfile, OfficerProfile, District,
)

logger = logging.getLogger(__name__)

# Matches PORTALS[*].demoUser.email in src/components/AuthModal.tsx.
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "")

DEMO_ACCOUNTS = [
    {
        "email": "anandhi.m@gmail.com",
        "phone_number": "9840100001",
        "user_type": "citizen",
        "full_name_en": "M. Anandhi",
        "full_name_ta": "மு. ஆனந்தி",
        "district_name": "Madurai",
        "gender": "FEMALE",
        "community": "BC",
        "income_slab": "BELOW_2_5_LAKH",
    },
    {
        "email": "k.ramanathan@tn.gov.in",
        "phone_number": "9840100002",
        "user_type": "employee",
        "full_name_en": "K. Ramanathan",
        "full_name_ta": "கா. ராமநாதன்",
        "designation": "Village Administrative Officer (VAO)",
        "department_id": "dept-rev-01",
        "code": "TN-EMP-DEMO-001",
        "office_location": "Taluk Office, Madurai North",
    },
    {
        "email": "r.sundaram@tn.gov.in",
        "phone_number": "9840100003",
        "user_type": "officer",
        "full_name_en": "R. Sundaram",
        "full_name_ta": "ரா. சுந்தரம்",
        "designation": "Deputy Tahsildar",
        "department_id": "dept-rev-01",
        "code": "TN-OFF-DEMO-001",
        "jurisdiction_notes": "Madurai North Taluk",
    },
    {
        "email": "admin@tn.gov.in",
        "phone_number": "9840100004",
        "user_type": "super_admin",
        "full_name_en": "State System Administrator",
        "full_name_ta": "மாநில அமைப்பு நிர்வாகி",
        "designation": "Super Administrator",
        "department_id": "dept-spi-01",
        "code": "TN-ADM-DEMO-001",
        "office_location": "State Data Centre, Chennai",
    },
    {
        "email": "s.kabilan@tnega.tn.gov.in",
        "phone_number": "9840100005",
        "user_type": "employee",
        "full_name_en": "Dr. S. Kabilan",
        "full_name_ta": "முனைவர் ச. கபிலன்",
        "designation": "AI & Analytics Director",
        "department_id": "dept-spi-01",
        "code": "TN-ANA-DEMO-001",
        "office_location": "TNeGA, Chennai",
    },
]


async def _district_id(session: AsyncSession, name: str):
    return (await session.execute(
        select(District.id).where(District.name_en == name)
    )).scalar_one_or_none()


async def seed_demo_accounts(session: AsyncSession) -> int:
    if not DEMO_PASSWORD:
        logger.info("Demo accounts skipped; configure DEMO_PASSWORD to enable them.")
        return 0

    # Hash once for all accounts — avoids 5 × bcrypt calls on every startup.
    hashed_demo_pw = hash_password(DEMO_PASSWORD)
    created = 0
    for acc in DEMO_ACCOUNTS:
        existing = (await session.execute(
            select(User).where(User.email == acc["email"])
        )).scalar_one_or_none()
        if existing:
            existing.is_active = True
            existing.is_verified = True
            continue

        user_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"demo:{acc['email']}"))
        session.add(User(
            id=user_id,
            email=acc["email"],
            phone_number=acc["phone_number"],
            hashed_password=hashed_demo_pw,
            user_type=acc["user_type"],
            is_active=True,
            is_verified=True,
            preferred_language="en",
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        ))
        await session.flush()

        if acc["user_type"] == "citizen":
            session.add(CitizenProfile(
                id=str(uuid.uuid4()),
                user_id=user_id,
                full_name_en=acc["full_name_en"],
                full_name_ta=acc["full_name_ta"],
                date_of_birth=None,
                gender=acc.get("gender"),
                address_line="Demo address, Madurai",
                district_id=await _district_id(session, acc.get("district_name", "Madurai")),
                pincode="625001",
                income_slab=acc.get("income_slab"),
                community=acc.get("community"),
                created_at=datetime.utcnow(),
            ))
        elif acc["user_type"] in ("officer", "hod"):
            session.add(OfficerProfile(
                id=str(uuid.uuid4()),
                user_id=user_id,
                officer_code=acc["code"],
                department_id=acc["department_id"],
                designation=acc["designation"],
                jurisdiction_notes=acc.get("jurisdiction_notes"),
                full_name_en=acc["full_name_en"],
                full_name_ta=acc["full_name_ta"],
                created_at=datetime.utcnow(),
            ))
        else:
            session.add(EmployeeProfile(
                id=str(uuid.uuid4()),
                user_id=user_id,
                employee_code=acc["code"],
                department_id=acc["department_id"],
                designation=acc["designation"],
                office_location=acc.get("office_location"),
                full_name_en=acc["full_name_en"],
                full_name_ta=acc["full_name_ta"],
                created_at=datetime.utcnow(),
            ))
        created += 1

    return created


async def run() -> None:
    async with async_session_factory() as session:
        async with session.begin():
            created = await seed_demo_accounts(session)
    logger.info("Demo accounts ready (%d newly created).", created)
    print(f"Demo accounts ready ({created} newly created).")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    asyncio.run(run())

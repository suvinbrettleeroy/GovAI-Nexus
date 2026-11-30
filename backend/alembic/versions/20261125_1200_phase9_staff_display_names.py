"""Phase 9 — staff display names on employee/officer profiles

Login previously had no name to show for employees and officers, so the portal
header fell back to the raw email address.

Revision ID: phase9_staff_display_names
Revises: phase9_catalogue_provenance
Create Date: 2026-11-25
"""
from alembic import op
import sqlalchemy as sa

revision = 'phase9_staff_display_names'
down_revision = 'phase9_catalogue_provenance'
branch_labels = None
depends_on = None


def upgrade() -> None:
    for table in ('employee_profiles', 'officer_profiles'):
        op.add_column(table, sa.Column('full_name_en', sa.String(200), nullable=True))
        op.add_column(table, sa.Column('full_name_ta', sa.String(200), nullable=True))


def downgrade() -> None:
    for table in ('employee_profiles', 'officer_profiles'):
        op.drop_column(table, 'full_name_ta')
        op.drop_column(table, 'full_name_en')

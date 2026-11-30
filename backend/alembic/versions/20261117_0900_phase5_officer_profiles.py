"""phase5 officer profiles

Revision ID: phase5_officer_profiles
Revises: c3a4f1b8e920
Create Date: 2026-11-17 09:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = 'phase5_officer_profiles'
down_revision = 'c3a4f1b8e920'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'officer_profiles',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False),
        sa.Column('officer_code', sa.String(50), unique=True, nullable=False, index=True),
        sa.Column('department_id', sa.String(36), sa.ForeignKey('departments.id'), nullable=False),
        sa.Column('designation', sa.String(100), nullable=False),
        sa.Column('jurisdiction_notes', sa.String(500), nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False),
    )


def downgrade() -> None:
    op.drop_table('officer_profiles')

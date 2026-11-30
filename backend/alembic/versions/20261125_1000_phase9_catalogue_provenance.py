"""Phase 9 — catalogue provenance: official source registry + version history

Revision ID: phase9_catalogue_provenance
Revises: phase8_mobile_integrations
Create Date: 2026-11-25
"""
from alembic import op
import sqlalchemy as sa

revision = 'phase9_catalogue_provenance'
down_revision = 'phase8_mobile_integrations'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'official_source_registry',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('code', sa.String(60), nullable=False),
        sa.Column('name_en', sa.String(255), nullable=False),
        sa.Column('name_ta', sa.String(255), nullable=True),
        sa.Column('source_type', sa.String(50), nullable=False, server_default='PORTAL'),
        sa.Column('url', sa.String(500), nullable=False),
        sa.Column('owning_authority', sa.String(255), nullable=False),
        sa.Column('department_id', sa.String(36), sa.ForeignKey('departments.id'), nullable=True),
        sa.Column('covers', sa.Text(), nullable=True),
        sa.Column('jurisdiction', sa.String(30), nullable=False, server_default='STATE'),
        sa.Column('last_checked_date', sa.String(20), nullable=True),
        sa.Column('check_frequency_days', sa.Integer(), nullable=False, server_default='90'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_official_source_registry_code', 'official_source_registry', ['code'], unique=True)

    op.create_table(
        'scheme_version_history',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('entity_type', sa.String(30), nullable=False, server_default='SCHEME'),
        sa.Column('entity_id', sa.String(36), nullable=False),
        sa.Column('version_number', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('change_type', sa.String(40), nullable=False, server_default='CREATED'),
        sa.Column('change_summary', sa.Text(), nullable=False),
        sa.Column('changed_fields', sa.JSON(), nullable=True),
        sa.Column('previous_values', sa.JSON(), nullable=True),
        sa.Column('source_id', sa.String(36), sa.ForeignKey('official_source_registry.id'), nullable=True),
        sa.Column('government_order', sa.String(255), nullable=True),
        sa.Column('effective_from', sa.String(20), nullable=True),
        sa.Column('changed_by_user_id', sa.String(36), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_scheme_version_history_entity_type', 'scheme_version_history', ['entity_type'])
    op.create_index('ix_scheme_version_history_entity_id', 'scheme_version_history', ['entity_id'])


def downgrade() -> None:
    op.drop_index('ix_scheme_version_history_entity_id', table_name='scheme_version_history')
    op.drop_index('ix_scheme_version_history_entity_type', table_name='scheme_version_history')
    op.drop_table('scheme_version_history')
    op.drop_index('ix_official_source_registry_code', table_name='official_source_registry')
    op.drop_table('official_source_registry')

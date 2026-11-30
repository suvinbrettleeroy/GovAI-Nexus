"""phase7 AI and analytics centre tables

Revision ID: phase7_ai_analytics
Revises: phase5_officer_profiles
Create Date: 2026-11-17 12:00:00.000000

Adds:
  - transparency_publications  (publication approval workflow)
  - ai_governance_entries      (AI governance registry)
"""
from alembic import op
import sqlalchemy as sa

revision = 'phase7_ai_analytics'
down_revision = 'phase5_officer_profiles'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'transparency_publications',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('publication_type', sa.String(100), nullable=False),
        sa.Column('department', sa.String(200), nullable=True),
        sa.Column('source_authority', sa.String(255), nullable=False),
        sa.Column('summary', sa.Text, nullable=False),
        sa.Column('data_payload', sa.JSON, nullable=True),
        sa.Column('workflow_status', sa.String(50), nullable=False, server_default='DRAFT'),
        sa.Column('draft_by', sa.String(36), sa.ForeignKey('users.id', ondelete='SET NULL'), nullable=True),
        sa.Column('reviewed_by', sa.String(36), sa.ForeignKey('users.id', ondelete='SET NULL'), nullable=True),
        sa.Column('approved_by', sa.String(36), sa.ForeignKey('users.id', ondelete='SET NULL'), nullable=True),
        sa.Column('review_notes', sa.Text, nullable=True),
        sa.Column('data_period_start', sa.String(20), nullable=True),
        sa.Column('data_period_end', sa.String(20), nullable=True),
        sa.Column('published_at', sa.DateTime, nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('updated_at', sa.DateTime, nullable=False),
    )

    op.create_table(
        'ai_governance_entries',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('system_name', sa.String(150), unique=True, nullable=False),
        sa.Column('purpose', sa.Text, nullable=False),
        sa.Column('business_owner', sa.String(150), nullable=False),
        sa.Column('technical_owner', sa.String(150), nullable=False),
        sa.Column('ai_provider', sa.String(100), nullable=False),
        sa.Column('model_name', sa.String(150), nullable=False),
        sa.Column('model_version', sa.String(50), nullable=False),
        sa.Column('dataset_sources', sa.JSON, nullable=True),
        sa.Column('evaluation_results', sa.JSON, nullable=True),
        sa.Column('known_limitations', sa.Text, nullable=True),
        sa.Column('privacy_considerations', sa.Text, nullable=True),
        sa.Column('fairness_considerations', sa.Text, nullable=True),
        sa.Column('explainability_info', sa.Text, nullable=True),
        sa.Column('human_oversight_required', sa.Boolean, nullable=False, server_default='1'),
        sa.Column('risk_classification', sa.String(20), nullable=False, server_default='MEDIUM'),
        sa.Column('approval_status', sa.String(50), nullable=False, server_default='PENDING_REVIEW'),
        sa.Column('deployment_status', sa.String(50), nullable=False, server_default='PRODUCTION'),
        sa.Column('monitoring_status', sa.String(50), nullable=False, server_default='ACTIVE'),
        sa.Column('last_review_date', sa.String(20), nullable=True),
        sa.Column('next_review_date', sa.String(20), nullable=True),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('updated_at', sa.DateTime, nullable=False),
    )


def downgrade() -> None:
    op.drop_table('ai_governance_entries')
    op.drop_table('transparency_publications')

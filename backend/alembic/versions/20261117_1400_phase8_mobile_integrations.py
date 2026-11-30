"""phase8 mobile integrations tables

Revision ID: phase8_mobile_integrations
Revises: phase7_ai_analytics
Create Date: 2026-11-17 14:00:00.000000

Adds:
  - notification_preferences   (per-user, per-channel notification opt-in/out)
  - integration_events         (audit log for outbound external integration calls)
  - webhook_events             (inbound webhook event deduplication and processing log)
"""
from alembic import op
import sqlalchemy as sa

revision = 'phase8_mobile_integrations'
down_revision = 'phase7_ai_analytics'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'notification_preferences',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('user_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('channel', sa.String(20), nullable=False),
        sa.Column('event_type', sa.String(80), nullable=False),
        sa.Column('is_enabled', sa.Boolean(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.UniqueConstraint('user_id', 'channel', 'event_type', name='uq_notif_pref_user_channel_event'),
    )
    op.create_index('ix_notification_preferences_user_id', 'notification_preferences', ['user_id'])

    op.create_table(
        'integration_events',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('correlation_id', sa.String(36), nullable=False),
        sa.Column('integration_code', sa.String(80), nullable=False),
        sa.Column('event_type', sa.String(80), nullable=False),
        sa.Column('direction', sa.String(10), nullable=False, server_default='OUTBOUND'),
        sa.Column('status', sa.String(20), nullable=False, server_default='PENDING'),
        sa.Column('http_status_code', sa.Integer(), nullable=True),
        sa.Column('request_summary', sa.Text(), nullable=True),
        sa.Column('response_summary', sa.Text(), nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('duration_ms', sa.Float(), nullable=True),
        sa.Column('retry_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('idempotency_key', sa.String(100), nullable=True),
        sa.Column('triggered_by_user_id', sa.String(36), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_integration_events_correlation_id', 'integration_events', ['correlation_id'])
    op.create_index('ix_integration_events_integration_code', 'integration_events', ['integration_code'])
    op.create_index('ix_integration_events_idempotency_key', 'integration_events', ['idempotency_key'])

    op.create_table(
        'webhook_events',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('idempotency_key', sa.String(255), nullable=False, unique=True),
        sa.Column('provider', sa.String(80), nullable=False),
        sa.Column('event_type', sa.String(80), nullable=False),
        sa.Column('payload_hash', sa.String(64), nullable=False),
        sa.Column('signature_verified', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('processing_status', sa.String(20), nullable=False, server_default='RECEIVED'),
        sa.Column('processing_error', sa.Text(), nullable=True),
        sa.Column('received_at', sa.DateTime(), nullable=False),
        sa.Column('processed_at', sa.DateTime(), nullable=True),
    )
    op.create_index('ix_webhook_events_idempotency_key', 'webhook_events', ['idempotency_key'])


def downgrade() -> None:
    op.drop_table('webhook_events')
    op.drop_table('integration_events')
    op.drop_table('notification_preferences')

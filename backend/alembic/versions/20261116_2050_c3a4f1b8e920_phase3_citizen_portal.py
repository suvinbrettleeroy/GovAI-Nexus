"""phase3_citizen_portal

Revision ID: c3a4f1b8e920
Revises: 030c953b1d9e
Create Date: 2026-11-16 20:50:00.000000

Adds:
  - notifications table (in-app per-user notifications)
  - renewal_reminders table (citizen document/licence expiry tracking)
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'c3a4f1b8e920'
down_revision: Union[str, None] = '030c953b1d9e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'notifications',
        sa.Column('id', sa.String(36), nullable=False),
        sa.Column('user_id', sa.String(36), nullable=False),
        sa.Column('notification_type', sa.String(50), nullable=False),
        sa.Column('title_en', sa.String(255), nullable=False),
        sa.Column('title_ta', sa.String(255), nullable=True),
        sa.Column('message_en', sa.Text(), nullable=False),
        sa.Column('message_ta', sa.Text(), nullable=True),
        sa.Column('related_entity_type', sa.String(50), nullable=True),
        sa.Column('related_entity_id', sa.String(36), nullable=True),
        sa.Column('is_read', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('read_at', sa.DateTime(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('notifications', schema=None) as batch_op:
        batch_op.create_index('ix_notifications_user_id', ['user_id'], unique=False)

    op.create_table(
        'renewal_reminders',
        sa.Column('id', sa.String(36), nullable=False),
        sa.Column('user_id', sa.String(36), nullable=False),
        sa.Column('reminder_type', sa.String(50), nullable=False),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('document_number', sa.String(100), nullable=True),
        sa.Column('expiry_date', sa.String(20), nullable=False),
        sa.Column('remind_days_before', sa.Integer(), nullable=False, server_default='30'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='1'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    with op.batch_alter_table('renewal_reminders', schema=None) as batch_op:
        batch_op.create_index('ix_renewal_reminders_user_id', ['user_id'], unique=False)


def downgrade() -> None:
    with op.batch_alter_table('renewal_reminders', schema=None) as batch_op:
        batch_op.drop_index('ix_renewal_reminders_user_id')
    op.drop_table('renewal_reminders')

    with op.batch_alter_table('notifications', schema=None) as batch_op:
        batch_op.drop_index('ix_notifications_user_id')
    op.drop_table('notifications')

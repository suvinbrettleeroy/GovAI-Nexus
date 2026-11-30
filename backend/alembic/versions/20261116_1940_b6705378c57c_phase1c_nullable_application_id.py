"""phase1c_nullable_application_id

Revision ID: b6705378c57c
Revises: 827731c32640
Create Date: 2026-11-16 19:40:41.053484

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b6705378c57c'
down_revision: Union[str, None] = '827731c32640'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('application_documents', schema=None) as batch_op:
        batch_op.alter_column('application_id',
               existing_type=sa.VARCHAR(length=36),
               nullable=True)
        batch_op.alter_column('scan_status',
               existing_type=sa.VARCHAR(length=50),
               server_default=None,
               existing_nullable=False)
        # FK owner_id -> users.id — unnamed is fine in SQLite batch mode (whole table is rewritten)


def downgrade() -> None:
    with op.batch_alter_table('application_documents', schema=None) as batch_op:
        pass  # FK was not given a name; nothing to drop
        batch_op.alter_column('scan_status',
               existing_type=sa.VARCHAR(length=50),
               server_default=sa.text("'UPLOADED'"),
               existing_nullable=False)
        batch_op.alter_column('application_id',
               existing_type=sa.VARCHAR(length=36),
               nullable=False)

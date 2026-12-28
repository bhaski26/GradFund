"""Add non-destructive performance indexes for user-scoped financial queries

Revision ID: 0001_add_performance_indexes
Revises:
Create Date: 2026-12-28

"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy import inspect

revision: str = "0001_add_performance_indexes"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _ensure_index(table_name: str, index_name: str, columns: list[str]) -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    if table_name not in inspector.get_table_names():
        return
    existing = {idx["name"] for idx in inspector.get_indexes(table_name)}
    if index_name not in existing:
        op.create_index(index_name, table_name, columns, unique=False)


def upgrade() -> None:
    _ensure_index("incomes", "ix_incomes_user_id", ["user_id"])
    _ensure_index("expenses", "ix_expenses_user_id", ["user_id"])
    _ensure_index("expenses", "ix_expenses_expense_date", ["expense_date"])
    _ensure_index("expenses", "ix_expenses_category", ["category"])
    _ensure_index("budgets", "ix_budgets_user_id", ["user_id"])


def downgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    for table_name, index_name in [
        ("budgets", "ix_budgets_user_id"),
        ("expenses", "ix_expenses_category"),
        ("expenses", "ix_expenses_expense_date"),
        ("expenses", "ix_expenses_user_id"),
        ("incomes", "ix_incomes_user_id"),
    ]:
        if table_name not in inspector.get_table_names():
            continue
        existing = {idx["name"] for idx in inspector.get_indexes(table_name)}
        if index_name in existing:
            op.drop_index(index_name, table_name=table_name)

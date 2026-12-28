from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.expenses import apply_date_filter
from app.api.income import MONTH_ORDER
from app.core.security import get_current_user
from app.database.dependencies import get_db
from app.models.budget import Budget
from app.models.expense import Expense
from app.models.income import Income
from app.models.user import User
from app.schemas.analytics import (
    BudgetPerformanceItem,
    BudgetPerformanceResponse,
    CategoryBreakdownResponse,
    MonthOverMonthComparison,
    MonthlySummaryResponse,
    MonthlyTrendsResponse,
    TrendPoint,
)
from app.services.analytics_service import (
    generate_category_breakdown,
    generate_monthly_summary,
    generate_monthly_trends,
)
from app.services.financial_metrics_service import (
    calculate_budget_usage,
    calculate_total_savings,
)

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


def _month_bounds(year: int, month: int) -> tuple[date, date]:
    start = date(year, month, 1)
    end = date(year + 1, 1, 1) if month == 12 else date(year, month + 1, 1)
    return start, end


def _get_month_totals(
    db: Session,
    user_id: int,
    month_num: int,
    year: int,
) -> tuple[float, float, float]:
    month_name = date(year, month_num, 1).strftime("%B")
    start_date, end_date = _month_bounds(year, month_num)

    total_income = float(
        (
            db.query(func.sum(Income.amount))
            .filter(
                Income.user_id == user_id,
                Income.month == month_name,
                Income.year == year,
            )
            .scalar()
        )
        or 0
    )

    total_expenses = float(
        (
            db.query(func.sum(Expense.amount))
            .filter(
                Expense.user_id == user_id,
                Expense.expense_date >= start_date,
                Expense.expense_date < end_date,
            )
            .scalar()
        )
        or 0
    )

    budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == user_id,
            Budget.month == month_name,
            Budget.year == year,
        )
        .first()
    )
    budget_limit = float(budget.monthly_limit) if budget else 0.0

    return round(total_income, 2), round(total_expenses, 2), round(budget_limit, 2)


@router.get(
    "/monthly-summary",
    response_model=MonthlySummaryResponse,
)
def get_monthly_summary(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if (month is None) != (year is None):
        raise HTTPException(
            status_code=400,
            detail="Month and year must be provided together",
        )

    today = date.today()
    target_month = month if month is not None else today.month
    target_year = year if year is not None else today.year

    total_income, total_expenses, _ = _get_month_totals(
        db,
        current_user.id,
        target_month,
        target_year,
    )

    label = date(target_year, target_month, 1).strftime("%B %Y")

    return generate_monthly_summary(
        label,
        total_income,
        total_expenses,
    )


@router.get(
    "/category-breakdown",
    response_model=CategoryBreakdownResponse,
)
def get_category_breakdown(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    base_query = db.query(
        Expense.category,
        func.sum(Expense.amount).label("total"),
    ).filter(Expense.user_id == current_user.id)

    base_query = apply_date_filter(base_query, month, year)

    category_summary = base_query.group_by(Expense.category).all()

    total_expenses = sum(float(item.total or 0) for item in category_summary)

    if total_expenses <= 0:
        return CategoryBreakdownResponse(categories=[])

    return generate_category_breakdown(
        category_summary,
        total_expenses,
    )


@router.get(
    "/monthly-trends",
    response_model=MonthlyTrendsResponse,
)
def get_monthly_trends(
    months: int = Query(default=6, ge=1, le=24),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    points: list[TrendPoint] = []

    for offset in range(months - 1, -1, -1):
        month_index = (today.year * 12 + (today.month - 1)) - offset
        target_year = month_index // 12
        target_month = (month_index % 12) + 1

        income, expenses, budget_limit = _get_month_totals(
            db,
            current_user.id,
            target_month,
            target_year,
        )
        savings = calculate_total_savings(income, expenses)
        label = date(target_year, target_month, 1).strftime("%b %Y")

        points.append(
            TrendPoint(
                label=label,
                month=target_month,
                year=target_year,
                income=income,
                expenses=expenses,
                savings=savings,
                budget_limit=budget_limit,
            )
        )

    return generate_monthly_trends(points)


@router.get(
    "/budget-performance",
    response_model=BudgetPerformanceResponse,
)
def get_budget_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budgets = (
        db.query(Budget)
        .filter(Budget.user_id == current_user.id)
        .all()
    )

    budgets.sort(
        key=lambda b: (b.year, MONTH_ORDER.get(b.month, 0)),
        reverse=True,
    )

    items: list[BudgetPerformanceItem] = []

    for budget in budgets:
        month_num = MONTH_ORDER.get(budget.month)
        if not month_num:
            continue

        start_date, end_date = _month_bounds(budget.year, month_num)
        total_expenses = round(
            float(
                (
                    db.query(func.sum(Expense.amount))
                    .filter(
                        Expense.user_id == current_user.id,
                        Expense.expense_date >= start_date,
                        Expense.expense_date < end_date,
                    )
                    .scalar()
                )
                or 0
            ),
            2,
        )

        limit = round(float(budget.monthly_limit), 2)
        remaining = round(limit - total_expenses, 2)
        usage_pct = calculate_budget_usage(limit, total_expenses)

        if limit <= 0:
            status_label = "Budget Not Set"
        elif usage_pct < 80:
            status_label = "Within Budget"
        elif usage_pct <= 100:
            status_label = "Near Budget Limit"
        else:
            status_label = "Over Budget"

        items.append(
            BudgetPerformanceItem(
                month=budget.month,
                year=budget.year,
                label=f"{budget.month} {budget.year}",
                monthly_limit=limit,
                total_expenses=total_expenses,
                remaining=remaining,
                usage_percentage=usage_pct,
                status=status_label,
            )
        )

    return BudgetPerformanceResponse(items=items)


def _pct_change(current: float, previous: float) -> float | None:
    if previous == 0:
        return None
    return round(((current - previous) / abs(previous)) * 100, 2)


@router.get(
    "/month-over-month",
    response_model=MonthOverMonthComparison,
)
def get_month_over_month(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if (month is None) != (year is None):
        raise HTTPException(
            status_code=400,
            detail="Month and year must be provided together",
        )

    today = date.today()
    cur_month = month if month is not None else today.month
    cur_year = year if year is not None else today.year

    if cur_month == 1:
        prev_month, prev_year = 12, cur_year - 1
    else:
        prev_month, prev_year = cur_month - 1, cur_year

    cur_income, cur_expenses, _ = _get_month_totals(
        db, current_user.id, cur_month, cur_year
    )
    prev_income, prev_expenses, _ = _get_month_totals(
        db, current_user.id, prev_month, prev_year
    )

    cur_savings = calculate_total_savings(cur_income, cur_expenses)
    prev_savings = calculate_total_savings(prev_income, prev_expenses)

    return MonthOverMonthComparison(
        current_label=date(cur_year, cur_month, 1).strftime("%B %Y"),
        previous_label=date(prev_year, prev_month, 1).strftime("%B %Y"),
        income_change_pct=_pct_change(cur_income, prev_income),
        expense_change_pct=_pct_change(cur_expenses, prev_expenses),
        savings_change_pct=_pct_change(cur_savings, prev_savings),
        current_income=cur_income,
        previous_income=prev_income,
        current_expenses=cur_expenses,
        previous_expenses=prev_expenses,
        current_savings=cur_savings,
        previous_savings=prev_savings,
    )

from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.auth import ensure_current_month_budget
from app.core.security import get_current_user
from app.database.dependencies import get_db
from app.models.budget import Budget
from app.models.expense import Expense
from app.models.income import Income
from app.models.user import User
from app.schemas.dashboard import DashboardResponse
from app.services.financial_metrics_service import (
    calculate_budget_usage,
    calculate_health_score,
    calculate_savings_rate,
    calculate_total_savings,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/",
    response_model=DashboardResponse,
)
def get_dashboard(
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
    target_month_num = month if month is not None else today.month
    target_year = year if year is not None else today.year
    target_month_name = date(target_year, target_month_num, 1).strftime("%B")
    is_current_month = (
        target_month_num == today.month and target_year == today.year
    )

    # ----------------------------------------------
    # BUDGET
    # ----------------------------------------------

    if is_current_month:
        db_budget = ensure_current_month_budget(db, current_user.id, commit=True)
    else:
        db_budget = (
            db.query(Budget)
            .filter(
                Budget.user_id == current_user.id,
                Budget.month == target_month_name,
                Budget.year == target_year,
            )
            .first()
        )

    monthly_limit = round(float(db_budget.monthly_limit), 2) if db_budget else 0.0

    # ----------------------------------------------
    # EXPENSES FOR TARGET MONTH
    # ----------------------------------------------

    month_start = date(target_year, target_month_num, 1)
    if target_month_num == 12:
        next_month = date(target_year + 1, 1, 1)
    else:
        next_month = date(target_year, target_month_num + 1, 1)

    total_expenses = round(
        float(
            (
                db.query(func.sum(Expense.amount))
                .filter(
                    Expense.user_id == current_user.id,
                    Expense.expense_date >= month_start,
                    Expense.expense_date < next_month,
                )
                .scalar()
            )
            or 0
        ),
        2,
    )

    # ----------------------------------------------
    # INCOME FOR TARGET MONTH
    # ----------------------------------------------

    total_income = round(
        float(
            (
                db.query(func.sum(Income.amount))
                .filter(
                    Income.user_id == current_user.id,
                    Income.month == target_month_name,
                    Income.year == target_year,
                )
                .scalar()
            )
            or 0
        ),
        2,
    )

    # ----------------------------------------------
    # FINANCIAL METRICS
    # ----------------------------------------------

    remaining_budget = round(monthly_limit - total_expenses, 2)
    net_savings = calculate_total_savings(total_income, total_expenses)
    savings_rate = calculate_savings_rate(total_income, total_expenses)
    usage_percentage = calculate_budget_usage(monthly_limit, total_expenses)

    # ----------------------------------------------
    # FINANCIAL HEALTH SCORE V2
    # ----------------------------------------------

    health_score = calculate_health_score(
        usage_percentage,
        savings_rate,
        has_budget=monthly_limit > 0,
        has_income=total_income > 0,
    )

    # ----------------------------------------------
    # FINANCIAL STATUS (kept for API contract)
    # ----------------------------------------------

    if health_score >= 90:
        financial_status = "Excellent"
    elif health_score >= 75:
        financial_status = "Good"
    elif health_score >= 50:
        financial_status = "Warning"
    else:
        financial_status = "Critical"

    # ----------------------------------------------
    # BUDGET STATUS & FACTUAL MESSAGE
    # ----------------------------------------------

    if monthly_limit <= 0:
        budget_status = "Budget Not Set"
        message = (
            "Your monthly budget has not been configured yet. "
            "Set your monthly budget, add your income, and record expenses "
            "to unlock personalized financial tracking."
        )
    elif usage_percentage < 80:
        budget_status = "Within Budget"
        message = (
            f"You have used {usage_percentage:.2f}% of your monthly budget "
            f"and saved {savings_rate:.2f}% of your income for {target_month_name} {target_year}."
        )
    elif usage_percentage <= 100:
        budget_status = "Near Budget Limit"
        message = (
            f"You have used {usage_percentage:.2f}% of your monthly budget "
            f"for {target_month_name} {target_year}, with ₹{remaining_budget:,.2f} remaining."
        )
    else:
        budget_status = "Over Budget"
        message = (
            f"You have exceeded your {target_month_name} {target_year} monthly budget "
            f"by ₹{abs(remaining_budget):,.2f}."
        )

    return DashboardResponse(
        monthly_limit=monthly_limit,
        total_income=total_income,
        total_expenses=total_expenses,
        remaining_budget=remaining_budget,
        net_savings=net_savings,
        savings_rate=savings_rate,
        usage_percentage=usage_percentage,
        health_score=health_score,
        financial_status=financial_status,
        budget_status=budget_status,
        message=message,
    )

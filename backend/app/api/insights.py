from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database.dependencies import get_db
from app.models.budget import Budget
from app.models.expense import Expense
from app.models.income import Income
from app.models.user import User
from app.schemas.insights import Insight, InsightsResponse
from app.services.financial_metrics_service import (
    calculate_budget_usage,
    calculate_savings_rate,
)
from app.services.insights_service import (
    generate_achievement_insight,
    generate_budget_usage_insight,
    generate_recommendation_insight,
    generate_savings_insight,
    generate_spending_insight,
)
from app.services.spending_analysis_service import (
    get_current_month_range,
    get_highest_spending_category,
)

router = APIRouter(
    prefix="/insights",
    tags=["Insights"],
)


@router.get(
    "/",
    response_model=InsightsResponse,
)
def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()
    current_month = today.strftime("%B")
    current_year = today.year
    month_start, next_month = get_current_month_range()

    total_income = float(
        (
            db.query(func.sum(Income.amount))
            .filter(
                Income.user_id == current_user.id,
                Income.month == current_month,
                Income.year == current_year,
            )
            .scalar()
        )
        or 0
    )

    total_expenses = float(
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
    )

    savings_rate = calculate_savings_rate(total_income, total_expenses)

    insights: list[Insight] = []

    db_budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == current_user.id,
            Budget.month == current_month,
            Budget.year == current_year,
        )
        .first()
    )

    if db_budget and db_budget.monthly_limit > 0:
        usage_percentage = calculate_budget_usage(
            db_budget.monthly_limit,
            total_expenses,
        )
        budget_insight = generate_budget_usage_insight(usage_percentage)
        if budget_insight:
            insights.append(budget_insight)
    else:
        usage_percentage = 0.0
        insights.append(
            Insight(
                type="warning",
                title="Monthly Budget Not Configured",
                description=(
                    f"Set your {current_month} {current_year} spending limit "
                    "to track budget utilization and unlock full health scoring."
                ),
            )
        )

    savings_insight = generate_savings_insight(savings_rate)
    if savings_insight:
        insights.append(savings_insight)

    highest_category, category_percentage = get_highest_spending_category(
        db,
        current_user.id,
    )

    if highest_category is not None:
        spending_insight = generate_spending_insight(
            highest_category,
            category_percentage,
        )
        if spending_insight:
            insights.append(spending_insight)

        rec_insight = generate_recommendation_insight(highest_category)
        if rec_insight:
            insights.append(rec_insight)

    achievement = generate_achievement_insight(savings_rate, usage_percentage)
    if achievement:
        insights.append(achievement)

    return InsightsResponse(insights=insights)

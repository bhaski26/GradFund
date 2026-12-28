from app.schemas.analytics import (
    CategoryBreakdown,
    CategoryBreakdownResponse,
    MonthlySummaryResponse,
    MonthlyTrendsResponse,
    TrendPoint,
)
from app.services.financial_metrics_service import (
    calculate_savings_rate,
    calculate_total_savings,
)


def generate_monthly_summary(
    month: str,
    total_income: float,
    total_expenses: float,
) -> MonthlySummaryResponse:
    total_savings = calculate_total_savings(
        total_income,
        total_expenses,
    )

    savings_rate = calculate_savings_rate(
        total_income,
        total_expenses,
    )

    return MonthlySummaryResponse(
        month=month,
        total_income=round(float(total_income), 2),
        total_expenses=round(float(total_expenses), 2),
        total_savings=round(float(total_savings), 2),
        savings_rate=round(savings_rate, 2),
    )


def generate_category_breakdown(
    category_summary,
    total_expenses: float,
) -> CategoryBreakdownResponse:
    if total_expenses <= 0:
        return CategoryBreakdownResponse(categories=[])

    categories: list[CategoryBreakdown] = []

    for item in category_summary:
        amount = float(item.total or 0)
        percentage = (amount / float(total_expenses)) * 100

        categories.append(
            CategoryBreakdown(
                category=str(item.category).title(),
                amount=round(amount, 2),
                percentage=round(percentage, 2),
            )
        )

    categories.sort(key=lambda c: c.amount, reverse=True)

    return CategoryBreakdownResponse(categories=categories)


def generate_monthly_trends(
    points: list[TrendPoint],
) -> MonthlyTrendsResponse:
    return MonthlyTrendsResponse(months=points)

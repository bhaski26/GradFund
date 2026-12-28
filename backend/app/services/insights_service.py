from app.schemas.insights import Insight


def generate_savings_insight(
    savings_rate: float,
):
    if savings_rate >= 50:
        return Insight(
            type="success",
            title="Strong Savings Momentum",
            description=(
                f"You saved {round(savings_rate, 2)}% "
                "of your income this month."
            ),
        )

    if savings_rate >= 20:
        return Insight(
            type="info",
            title="Steady Savings",
            description=(
                f"You saved {round(savings_rate, 2)}% "
                "of your income this month. Keep building your cushion."
            ),
        )

    return None


def generate_budget_usage_insight(
    usage_percentage: float,
):
    if usage_percentage > 100:
        return Insight(
            type="warning",
            title="Budget Exceeded",
            description=(
                f"You have used {round(usage_percentage, 2)}% "
                "of your monthly budget."
            ),
        )

    if usage_percentage >= 80:
        return Insight(
            type="warning",
            title="Approaching Budget Limit",
            description=(
                f"You have used {round(usage_percentage, 2)}% "
                "of your monthly budget."
            ),
        )

    return Insight(
        type="info",
        title="Budget Usage",
        description=(
            f"You have used {round(usage_percentage, 2)}% "
            "of your monthly budget."
        ),
    )


def generate_spending_insight(
    highest_category,
    category_percentage: float,
):
    if highest_category is None:
        return None

    return Insight(
        type="spending",
        title="Highest Spending Category",
        description=(
            f"{highest_category.category.title()} "
            f"accounts for {round(category_percentage, 2)}% "
            "of your monthly expenses."
        ),
    )


def generate_recommendation_insight(
    highest_category,
):
    if highest_category is None:
        return None

    potential_saving = float(highest_category.total) * 0.10

    return Insight(
        type="recommendation",
        title="Savings Opportunity",
        description=(
            f"Reducing {highest_category.category.title()} "
            f"expenses by 10% could save approximately "
            f"₹{round(potential_saving, 2):,.2f} this month."
        ),
    )


def generate_achievement_insight(
    savings_rate: float,
    usage_percentage: float,
):
    if savings_rate >= 50 and 0 < usage_percentage <= 75:
        return Insight(
            type="achievement",
            title="Financial Discipline",
            description=(
                "You maintained strong savings and stayed well "
                "within your monthly budget this month."
            ),
        )

    return None


def generate_spending_summary(
    highest_category,
    category_percentage: float,
) -> str:
    if highest_category is None:
        return "You have not recorded any expenses this month yet."

    return (
        f"Your highest spending category is "
        f"{highest_category.category.title()}, "
        f"accounting for {round(category_percentage, 2)}% "
        "of your total expenses."
    )


def generate_savings_recommendation(
    highest_category,
) -> str:
    if highest_category is None:
        return "Start tracking your expenses to unlock personalized savings tips."

    potential_saving = float(highest_category.total) * 0.10

    return (
        f"Reducing {highest_category.category.title()} "
        "expenses by 10% could save approximately "
        f"₹{round(potential_saving, 2)} this month."
    )

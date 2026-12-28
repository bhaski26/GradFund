from app.schemas.ai import FinancialContext
from app.services.prompt_builder import build_financial_prompt

if __name__ == "__main__":
    context = FinancialContext(
        total_income=60000,
        total_expenses=630,
        total_savings=59370,
        savings_rate=98.95,
        monthly_limit=25000,
        budget_usage=2.52,
        health_score=98,
        budget_status="Within Budget",
    )

    prompt = build_financial_prompt(
        "How am I doing financially?",
        context,
        highest_category=None,
        category_percentage=0,
    )

    print(prompt)

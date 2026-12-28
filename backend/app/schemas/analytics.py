from pydantic import BaseModel


class MonthlySummaryResponse(BaseModel):
    month: str
    total_income: float
    total_expenses: float
    total_savings: float
    savings_rate: float


class CategoryBreakdown(BaseModel):
    category: str
    amount: float
    percentage: float


class CategoryBreakdownResponse(BaseModel):
    categories: list[CategoryBreakdown]


class TrendPoint(BaseModel):
    label: str
    month: int
    year: int
    income: float
    expenses: float
    savings: float
    budget_limit: float = 0.0


class MonthlyTrendsResponse(BaseModel):
    months: list[TrendPoint]


class BudgetPerformanceItem(BaseModel):
    month: str
    year: int
    label: str
    monthly_limit: float
    total_expenses: float
    remaining: float
    usage_percentage: float
    status: str


class BudgetPerformanceResponse(BaseModel):
    items: list[BudgetPerformanceItem]


class MonthOverMonthComparison(BaseModel):
    current_label: str
    previous_label: str
    income_change_pct: float | None
    expense_change_pct: float | None
    savings_change_pct: float | None
    current_income: float
    previous_income: float
    current_expenses: float
    previous_expenses: float
    current_savings: float
    previous_savings: float

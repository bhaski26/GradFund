from enum import Enum
from pydantic import BaseModel, Field, field_validator


class AIQuestion(BaseModel):
    question: str = Field(min_length=1, max_length=2000)

    @field_validator("question")
    @classmethod
    def strip_question(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question cannot be empty")
        return cleaned


class AIResponse(BaseModel):
    answer: str


class FinancialContext(BaseModel):
    total_income: float
    total_expenses: float
    total_savings: float
    savings_rate: float
    monthly_limit: float
    budget_usage: float
    health_score: int
    budget_status: str


class Intent(str, Enum):
    HEALTH = "HEALTH"
    SAVINGS = "SAVINGS"
    BUDGET = "BUDGET"
    SPENDING = "SPENDING"
    GENERAL = "GENERAL"

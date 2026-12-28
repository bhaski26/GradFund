from datetime import date
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.constants.expense_categories import ExpenseCategory


class ExpenseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    amount: float = Field(gt=0)
    category: ExpenseCategory
    expense_date: date

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Expense title cannot be empty")
        return cleaned


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    amount: float
    category: ExpenseCategory
    expense_date: date


class ExpenseUpdate(ExpenseCreate):
    pass

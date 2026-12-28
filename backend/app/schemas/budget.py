from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.income import VALID_MONTHS


class BudgetCreate(BaseModel):
    monthly_limit: float = Field(gt=0)
    month: str
    year: int = Field(ge=2000, le=2100)

    @field_validator("month")
    @classmethod
    def validate_month(cls, value: str) -> str:
        cleaned = value.strip().title()
        if cleaned not in VALID_MONTHS:
            raise ValueError("Invalid month name")
        return cleaned


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    monthly_limit: float
    month: str
    year: int

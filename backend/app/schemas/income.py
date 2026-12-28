from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

VALID_MONTHS = {
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
}


class IncomeCreate(BaseModel):
    amount: float = Field(gt=0)
    source: str = Field(min_length=1, max_length=100)
    month: str
    year: int = Field(ge=2000, le=2100)

    @field_validator("source")
    @classmethod
    def strip_source(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Income source cannot be empty")
        return cleaned

    @field_validator("month")
    @classmethod
    def validate_month(cls, value: str) -> str:
        cleaned = value.strip().title()
        if cleaned not in VALID_MONTHS:
            raise ValueError("Invalid month name")
        return cleaned


class IncomeUpdate(IncomeCreate):
    pass


class IncomeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: float
    source: str
    month: str
    year: int
    created_at: datetime

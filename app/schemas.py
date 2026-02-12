from __future__ import annotations

from pydantic import BaseModel, Field


class ValidationErrorItem(BaseModel):
    row: int = Field(..., description="CSV row number (header is row 1)")
    error: str = Field(..., description="Validation failure message")


class IngestionResponse(BaseModel):
    source_file: str
    rows_accepted: int
    rows_rejected: int
    inserted_rows: int
    validation_errors: list[ValidationErrorItem]

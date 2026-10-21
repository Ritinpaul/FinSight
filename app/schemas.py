from __future__ import annotations

from datetime import date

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


class CategorizationRequest(BaseModel):
    start_date: date | None = None
    end_date: date | None = None


class CategorizationResponse(BaseModel):
    rows_scanned: int
    normalized_upserted: int
    rule_assigned: int
    llm_fallback_count: int
    final_coverage_pct: float = Field(..., description="Final category coverage percentage")

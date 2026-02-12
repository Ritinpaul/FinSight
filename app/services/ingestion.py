from __future__ import annotations

import csv
from dataclasses import dataclass
from datetime import datetime
from io import StringIO
from typing import Any

REQUIRED_COLUMNS = {"txn_date", "amount", "merchant", "description", "account_id"}
DATE_FORMATS = ("%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y")


@dataclass
class ParsedIngestion:
    accepted_rows: list[dict[str, Any]]
    rows_accepted: int
    rows_rejected: int
    validation_errors: list[dict[str, Any]]


def _parse_date(value: str) -> str:
    for fmt in DATE_FORMATS:
        try:
            parsed = datetime.strptime(value, fmt)
            return parsed.date().isoformat()
        except ValueError:
            continue
    raise ValueError("txn_date must match one of: YYYY-MM-DD, DD-MM-YYYY, MM/DD/YYYY")


def _validate_row(row: dict[str, str]) -> dict[str, Any]:
    for col in REQUIRED_COLUMNS:
        if not (row.get(col) or "").strip():
            raise ValueError(f"Missing required value for '{col}'")

    validated = {key: (value or "").strip() for key, value in row.items()}
    validated["txn_date"] = _parse_date(validated["txn_date"])

    try:
        amount = float(validated["amount"])
    except ValueError as exc:
        raise ValueError("amount must be numeric") from exc

    validated["amount"] = f"{amount:.2f}"
    return validated


def parse_transactions_csv(file_bytes: bytes, max_validation_errors: int = 100) -> ParsedIngestion:
    if not file_bytes:
        raise ValueError("Uploaded file is empty")

    decoded = file_bytes.decode("utf-8-sig")
    reader = csv.DictReader(StringIO(decoded))

    if not reader.fieldnames:
        raise ValueError("CSV file must contain a header row")

    missing_columns = REQUIRED_COLUMNS.difference(set(reader.fieldnames))
    if missing_columns:
        missing = ", ".join(sorted(missing_columns))
        raise ValueError(f"CSV is missing required columns: {missing}")

    accepted_rows: list[dict[str, Any]] = []
    validation_errors: list[dict[str, Any]] = []
    rejected_count = 0

    for row_number, row in enumerate(reader, start=2):
        try:
            accepted_rows.append(_validate_row(row))
        except ValueError as exc:
            rejected_count += 1
            if len(validation_errors) < max_validation_errors:
                validation_errors.append({"row": row_number, "error": str(exc)})

    return ParsedIngestion(
        accepted_rows=accepted_rows,
        rows_accepted=len(accepted_rows),
        rows_rejected=rejected_count,
        validation_errors=validation_errors,
    )

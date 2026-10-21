from __future__ import annotations

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile

from app.config import Settings, get_settings
from app.db import check_database_connection
from app.dependencies import get_phase2_processing_service, get_raw_transaction_repository
from app.repositories.raw_transactions import RawTransactionRepository
from app.schemas import CategorizationRequest, CategorizationResponse, IngestionResponse
from app.services.ingestion import parse_transactions_csv
from app.services.processing import Phase2ProcessingService

app = FastAPI(title="FinSight API", version="0.1.0")


@app.get("/health")
def health(settings: Settings = Depends(get_settings)) -> dict[str, str]:
    database_ok = check_database_connection(settings.database_url)
    return {
        "status": "ok" if database_ok else "degraded",
        "database": "ok" if database_ok else "unreachable",
    }


@app.post("/ingest/transactions", response_model=IngestionResponse)
def ingest_transactions(
    file: UploadFile = File(...),
    repository: RawTransactionRepository = Depends(get_raw_transaction_repository),
    settings: Settings = Depends(get_settings),
) -> IngestionResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="A CSV file with a filename is required")

    try:
        parsed = parse_transactions_csv(
            file.file.read(),
            max_validation_errors=settings.max_validation_errors,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    inserted_rows = repository.insert_many(file.filename, parsed.accepted_rows)

    return IngestionResponse(
        source_file=file.filename,
        rows_accepted=parsed.rows_accepted,
        rows_rejected=parsed.rows_rejected,
        inserted_rows=inserted_rows,
        validation_errors=parsed.validation_errors,
    )


@app.post("/process/categorize", response_model=CategorizationResponse)
def process_categorize(
    request: CategorizationRequest,
    service: Phase2ProcessingService = Depends(get_phase2_processing_service),
) -> CategorizationResponse:
    summary = service.run(start_date=request.start_date, end_date=request.end_date)

    return CategorizationResponse(
        rows_scanned=summary.rows_scanned,
        normalized_upserted=summary.normalized_upserted,
        rule_assigned=summary.rule_assigned,
        llm_fallback_count=summary.llm_fallback_count,
        final_coverage_pct=summary.final_coverage_pct,
    )

from __future__ import annotations

from fastapi import Depends

from app.config import Settings, get_settings
from app.repositories.phase2_processing import PostgresPhase2Repository
from app.repositories.raw_transactions import (
    PostgresRawTransactionRepository,
    RawTransactionRepository,
)
from app.services.processing import CategoryFallbackEngine, Phase2ProcessingService


def get_raw_transaction_repository(
    settings: Settings = Depends(get_settings),
) -> RawTransactionRepository:
    return PostgresRawTransactionRepository(settings.database_url)


def get_phase2_processing_service(
    settings: Settings = Depends(get_settings),
) -> Phase2ProcessingService:
    repository = PostgresPhase2Repository(settings.database_url)
    fallback_engine = CategoryFallbackEngine(settings)
    return Phase2ProcessingService(
        repository=repository,
        fallback_engine=fallback_engine,
        rule_confidence_threshold=settings.rule_confidence_threshold,
    )

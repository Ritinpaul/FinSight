from __future__ import annotations

from fastapi import Depends

from app.config import Settings, get_settings
from app.repositories.raw_transactions import PostgresRawTransactionRepository, RawTransactionRepository


def get_raw_transaction_repository(
    settings: Settings = Depends(get_settings),
) -> RawTransactionRepository:
    return PostgresRawTransactionRepository(settings.database_url)

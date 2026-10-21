from __future__ import annotations

import json
from datetime import date
from typing import Any

import psycopg

from app.services.processing import (
    NormalizedTransactionRecord,
    RawTransactionRecord,
)


class PostgresPhase2Repository:
    def __init__(self, database_url: str) -> None:
        self._database_url = database_url

    def fetch_raw_transactions(
        self,
        start_date: date | None = None,
        end_date: date | None = None,
    ) -> list[RawTransactionRecord]:
        query = """
            SELECT id, source_file, raw_payload
            FROM transactions_raw
            WHERE (%s::date IS NULL OR (raw_payload->>'txn_date')::date >= %s::date)
              AND (%s::date IS NULL OR (raw_payload->>'txn_date')::date <= %s::date)
            ORDER BY id ASC;
        """

        rows: list[RawTransactionRecord] = []
        with psycopg.connect(self._database_url) as conn:
            with conn.cursor() as cursor:
                cursor.execute(query, (start_date, start_date, end_date, end_date))
                for raw_id, source_file, raw_payload in cursor.fetchall():
                    payload = self._coerce_payload(raw_payload)
                    rows.append(
                        RawTransactionRecord(
                            raw_id=raw_id,
                            source_file=source_file,
                            raw_payload=payload,
                        )
                    )

        return rows

    def upsert_normalized_transactions(self, rows: list[NormalizedTransactionRecord]) -> int:
        if not rows:
            return 0

        query = """
            INSERT INTO transactions_normalized (
                txn_id,
                txn_date,
                amount,
                currency,
                merchant,
                description,
                account_id,
                category_rule,
                category_llm,
                category_final,
                is_income,
                source_raw_id
            ) VALUES (
                %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
            )
            ON CONFLICT (txn_id) DO UPDATE
            SET
                category_rule = EXCLUDED.category_rule,
                category_llm = EXCLUDED.category_llm,
                category_final = EXCLUDED.category_final,
                updated_at = NOW();
        """

        values = [
            (
                row.txn_id,
                row.txn_date,
                row.amount,
                row.currency,
                row.merchant,
                row.description,
                row.account_id,
                row.category_rule,
                row.category_llm,
                row.category_final,
                row.is_income,
                row.source_raw_id,
            )
            for row in rows
        ]

        with psycopg.connect(self._database_url) as conn:
            with conn.cursor() as cursor:
                cursor.executemany(query, values)
            conn.commit()

        return len(rows)

    @staticmethod
    def _coerce_payload(raw_payload: Any) -> dict[str, Any]:
        if isinstance(raw_payload, dict):
            return raw_payload
        if isinstance(raw_payload, str):
            return json.loads(raw_payload)
        raise TypeError("Unsupported raw_payload type returned from database")

from __future__ import annotations

import json
from typing import Any, Protocol

import psycopg


class RawTransactionRepository(Protocol):
    def insert_many(self, source_file: str, rows: list[dict[str, Any]]) -> int:
        """Persist raw transaction rows and return inserted count."""


class PostgresRawTransactionRepository:
    def __init__(self, database_url: str) -> None:
        self._database_url = database_url

    def insert_many(self, source_file: str, rows: list[dict[str, Any]]) -> int:
        if not rows:
            return 0

        values = [(source_file, json.dumps(row)) for row in rows]
        query = """
            INSERT INTO transactions_raw (source_file, raw_payload)
            VALUES (%s, %s::jsonb);
        """

        with psycopg.connect(self._database_url) as conn:
            with conn.cursor() as cursor:
                cursor.executemany(query, values)
            conn.commit()

        return len(rows)

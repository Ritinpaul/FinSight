from __future__ import annotations

from collections.abc import Generator
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.dependencies import get_raw_transaction_repository
from app.main import app


class FakeRawTransactionRepository:
    def __init__(self) -> None:
        self.source_file: str | None = None
        self.rows: list[dict[str, Any]] = []

    def insert_many(self, source_file: str, rows: list[dict[str, Any]]) -> int:
        self.source_file = source_file
        self.rows.extend(rows)
        return len(rows)


@pytest.fixture
def client_and_repo() -> Generator[tuple[TestClient, FakeRawTransactionRepository], None, None]:
    fake_repo = FakeRawTransactionRepository()
    app.dependency_overrides[get_raw_transaction_repository] = lambda: fake_repo

    with TestClient(app) as client:
        yield client, fake_repo

    app.dependency_overrides.clear()

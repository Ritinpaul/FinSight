from app.config import Settings
from app.services.processing import (
    CategoryFallbackEngine,
    NormalizedTransactionRecord,
    Phase2ProcessingService,
    RawTransactionRecord,
)


class FakePhase2Repository:
    def __init__(self) -> None:
        self._raw_rows = [
            RawTransactionRecord(
                raw_id=1,
                source_file="sample.csv",
                raw_payload={
                    "txn_date": "2026-04-01",
                    "amount": "-199.99",
                    "merchant": "cloudstack",
                    "description": "monthly saas subscription",
                    "account_id": "acct-1",
                },
            ),
            RawTransactionRecord(
                raw_id=2,
                source_file="sample.csv",
                raw_payload={
                    "txn_date": "2026-04-02",
                    "amount": "-45.00",
                    "merchant": "metrofuel",
                    "description": "transport topup",
                    "account_id": "acct-2",
                },
            ),
            RawTransactionRecord(
                raw_id=3,
                source_file="sample.csv",
                raw_payload={
                    "txn_date": "2026-04-03",
                    "amount": "-12.50",
                    "merchant": "local cafe",
                    "description": "office snacks",
                    "account_id": "acct-3",
                },
            ),
        ]
        self.upserted_rows: list[NormalizedTransactionRecord] = []

    def fetch_raw_transactions(self, start_date=None, end_date=None):
        return self._raw_rows

    def upsert_normalized_transactions(self, rows: list[NormalizedTransactionRecord]) -> int:
        self.upserted_rows = rows
        return len(rows)


def test_phase2_processing_normalizes_and_categorizes_rows() -> None:
    repo = FakePhase2Repository()
    settings = Settings(enable_llm_fallback=False)

    service = Phase2ProcessingService(
        repository=repo,
        fallback_engine=CategoryFallbackEngine(settings),
        rule_confidence_threshold=0.8,
    )

    summary = service.run()

    assert summary.rows_scanned == 3
    assert summary.normalized_upserted == 3
    assert summary.rule_assigned == 2
    assert summary.llm_fallback_count == 1
    assert summary.final_coverage_pct == 100.0

    fallback_row = repo.upserted_rows[2]
    assert fallback_row.account_id == "ACCT-3"
    assert fallback_row.category_final in {"office", "other_expense"}

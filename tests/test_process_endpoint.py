from fastapi.testclient import TestClient

from app.dependencies import get_phase2_processing_service
from app.main import app
from app.services.processing import Phase2ProcessingSummary


class FakeProcessingService:
    def run(self, start_date=None, end_date=None) -> Phase2ProcessingSummary:
        return Phase2ProcessingSummary(
            rows_scanned=100,
            normalized_upserted=100,
            rule_assigned=72,
            llm_fallback_count=28,
            final_coverage_pct=100.0,
        )


def test_process_categorize_endpoint_returns_summary() -> None:
    app.dependency_overrides[get_phase2_processing_service] = lambda: FakeProcessingService()

    with TestClient(app) as client:
        response = client.post("/process/categorize", json={})

    app.dependency_overrides.clear()

    assert response.status_code == 200
    payload = response.json()
    assert payload["rows_scanned"] == 100
    assert payload["normalized_upserted"] == 100
    assert payload["rule_assigned"] == 72
    assert payload["llm_fallback_count"] == 28
    assert payload["final_coverage_pct"] == 100.0

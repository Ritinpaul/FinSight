def test_ingest_transactions_accepts_valid_csv(client_and_repo) -> None:
    client, fake_repo = client_and_repo

    csv_payload = (
        "txn_date,amount,merchant,description,account_id\n"
        "2026-04-01,500.00,CloudStack,monthly subscription,ACCT-111\n"
        "2026-04-03,-120.25,MetroFuel,transport expense,ACCT-222\n"
    )

    response = client.post(
        "/ingest/transactions",
        files={"file": ("transactions.csv", csv_payload, "text/csv")},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["rows_accepted"] == 2
    assert payload["rows_rejected"] == 0
    assert payload["inserted_rows"] == 2
    assert fake_repo.source_file == "transactions.csv"
    assert len(fake_repo.rows) == 2


def test_ingest_transactions_rejects_invalid_header(client_and_repo) -> None:
    client, _ = client_and_repo

    csv_payload = "date,amount,description\n2026-04-01,100.00,test\n"

    response = client.post(
        "/ingest/transactions",
        files={"file": ("bad.csv", csv_payload, "text/csv")},
    )

    assert response.status_code == 400
    assert "missing required columns" in response.json()["detail"].lower()

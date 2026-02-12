from app.services.ingestion import parse_transactions_csv


def test_parse_transactions_csv_accepts_valid_rows() -> None:
    csv_bytes = (
        "txn_date,amount,merchant,description,account_id\n"
        "2026-04-01,1200.50,OfficeHub,monthly subscription,ACCT-101\n"
        "2026-04-02,-300.00,MetroFuel,transport expense,ACCT-202\n"
    ).encode("utf-8")

    parsed = parse_transactions_csv(csv_bytes)

    assert parsed.rows_accepted == 2
    assert parsed.rows_rejected == 0
    assert parsed.validation_errors == []


def test_parse_transactions_csv_collects_row_errors() -> None:
    csv_bytes = (
        "txn_date,amount,merchant,description,account_id\n"
        "2026-04-01,invalid,OfficeHub,monthly subscription,ACCT-101\n"
        ",-300.00,MetroFuel,transport expense,ACCT-202\n"
    ).encode("utf-8")

    parsed = parse_transactions_csv(csv_bytes)

    assert parsed.rows_accepted == 0
    assert parsed.rows_rejected == 2
    assert len(parsed.validation_errors) == 2

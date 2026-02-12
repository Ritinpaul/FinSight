from __future__ import annotations

import argparse
import csv
import random
from datetime import date, timedelta
from pathlib import Path

MERCHANTS = [
    "OfficeHub",
    "CloudStack",
    "MetroFuel",
    "LogiMove",
    "FoodCircle",
    "MarketSquare",
    "LedgerPro",
    "PayRoller",
]

DESCRIPTIONS = [
    "monthly subscription",
    "vendor payment",
    "transport expense",
    "client settlement",
    "office supplies",
    "marketing campaign",
    "salary payout",
    "maintenance service",
]


def build_rows(count: int) -> list[dict[str, str]]:
    random.seed(42)
    start_date = date.today() - timedelta(days=180)

    rows: list[dict[str, str]] = []
    for idx in range(count):
        txn_date = start_date + timedelta(days=random.randint(0, 180))
        amount = round(random.uniform(-2000.0, 4000.0), 2)
        merchant = random.choice(MERCHANTS)
        description = random.choice(DESCRIPTIONS)
        account_id = f"ACCT-{random.randint(100, 999)}"

        rows.append(
            {
                "txn_date": txn_date.isoformat(),
                "amount": f"{amount:.2f}",
                "merchant": merchant,
                "description": description,
                "account_id": account_id,
                "external_id": f"TXN-{idx + 1:06d}",
            }
        )

    return rows


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate sample FinSight transactions CSV")
    parser.add_argument("--rows", type=int, default=50000, help="Number of rows to generate")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/sample/transactions_50k.csv"),
        help="Output CSV file path",
    )

    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)

    rows = build_rows(args.rows)
    with args.output.open("w", newline="", encoding="utf-8") as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated {len(rows)} rows at {args.output}")


if __name__ == "__main__":
    main()

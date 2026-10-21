from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date
from hashlib import sha1
from typing import Any, Protocol

from app.config import Settings

RULE_CATEGORY_MAP = {
    "software": [
        "cloudstack",
        "aws",
        "azure",
        "gcp",
        "saas",
        "license",
        "subscription",
        "slack",
        "notion",
        "zoom",
    ],
    "transport": ["fuel", "metro", "uber", "lyft", "transport", "toll"],
    "utilities": ["electric", "water", "internet", "utility", "phone"],
    "rent": ["rent", "lease", "cowork"],
    "payroll": ["salary", "payroll", "stipend", "wage"],
    "marketing": ["ads", "campaign", "marketing"],
    "travel": ["flight", "hotel", "travel", "airbnb"],
    "bank_fees": ["fee", "chargeback", "bank fee"],
}

FALLBACK_CATEGORY_MAP = {
    "office": ["stationery", "supplies", "snacks", "office"],
    "software": ["hosting", "tool", "domain"],
    "tax": ["gst", "vat", "tax"],
    "other_expense": [],
}


@dataclass
class RawTransactionRecord:
    raw_id: int
    source_file: str
    raw_payload: dict[str, Any]


@dataclass
class NormalizedTransactionRecord:
    txn_id: str
    txn_date: str
    amount: str
    currency: str
    merchant: str
    description: str
    account_id: str
    category_rule: str | None
    category_llm: str | None
    category_final: str
    is_income: bool
    source_raw_id: int


@dataclass
class Phase2ProcessingSummary:
    rows_scanned: int
    normalized_upserted: int
    rule_assigned: int
    llm_fallback_count: int
    final_coverage_pct: float


class Phase2Repository(Protocol):
    def fetch_raw_transactions(
        self,
        start_date: date | None = None,
        end_date: date | None = None,
    ) -> list[RawTransactionRecord]:
        """Return raw transactions in the requested date window."""

    def upsert_normalized_transactions(self, rows: list[NormalizedTransactionRecord]) -> int:
        """Persist normalized transactions and return affected row count."""


class CategoryFallbackEngine:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def categorize(
        self,
        merchant: str,
        description: str,
        amount: float,
        is_income: bool,
    ) -> tuple[str, float, str]:
        if not self._settings.enable_llm_fallback:
            category, confidence = self._categorize_with_heuristics(
                merchant, description, is_income
            )
            return category, confidence, "heuristic"

        if self._settings.openai_api_key:
            try:
                category = self._categorize_with_langchain(merchant, description, amount, is_income)
                return category, 0.7, "llm"
            except Exception:
                # If LLM call fails, fall back to deterministic heuristic classification.
                pass

        category, confidence = self._categorize_with_heuristics(merchant, description, is_income)
        return category, confidence, "heuristic"

    def _categorize_with_langchain(
        self,
        merchant: str,
        description: str,
        amount: float,
        is_income: bool,
    ) -> str:
        from langchain_openai import ChatOpenAI

        allowed_categories = [
            "income",
            "software",
            "transport",
            "utilities",
            "rent",
            "payroll",
            "marketing",
            "travel",
            "bank_fees",
            "office",
            "tax",
            "other_expense",
        ]

        prompt = (
            "Classify this transaction into exactly one category from: "
            f"{', '.join(allowed_categories)}. "
            "Return only the category token.\n"
            f"merchant={merchant}\n"
            f"description={description}\n"
            f"amount={amount:.2f}\n"
            f"is_income={is_income}"
        )

        llm = ChatOpenAI(
            model=self._settings.openai_model,
            api_key=self._settings.openai_api_key,
            temperature=0,
        )

        response = llm.invoke(prompt)
        content = getattr(response, "content", "")
        category = str(content).strip().lower()

        if category not in allowed_categories:
            raise ValueError("LLM returned an unsupported category")

        return category

    def _categorize_with_heuristics(
        self,
        merchant: str,
        description: str,
        is_income: bool,
    ) -> tuple[str, float]:
        if is_income:
            return "income", 0.9

        combined = f"{merchant} {description}".lower()
        for category, keywords in FALLBACK_CATEGORY_MAP.items():
            if any(keyword in combined for keyword in keywords):
                return category, 0.6

        return "other_expense", 0.5


class Phase2ProcessingService:
    def __init__(
        self,
        repository: Phase2Repository,
        fallback_engine: CategoryFallbackEngine,
        rule_confidence_threshold: float,
    ) -> None:
        self._repository = repository
        self._fallback_engine = fallback_engine
        self._rule_confidence_threshold = rule_confidence_threshold

    def run(
        self,
        start_date: date | None = None,
        end_date: date | None = None,
    ) -> Phase2ProcessingSummary:
        raw_rows = self._repository.fetch_raw_transactions(start_date=start_date, end_date=end_date)

        normalized_rows: list[NormalizedTransactionRecord] = []
        rule_assigned = 0
        llm_fallback_count = 0

        for raw in raw_rows:
            normalized = _normalize_raw_row(raw)

            rule_category, rule_confidence = _categorize_with_rules(
                normalized.merchant,
                normalized.description,
                normalized.is_income,
            )

            category_llm: str | None = None
            if rule_category and rule_confidence >= self._rule_confidence_threshold:
                final_category = rule_category
                rule_assigned += 1
            else:
                llm_category, _llm_confidence, source = self._fallback_engine.categorize(
                    merchant=normalized.merchant,
                    description=normalized.description,
                    amount=float(normalized.amount),
                    is_income=normalized.is_income,
                )
                final_category = llm_category
                if source == "llm":
                    category_llm = llm_category
                llm_fallback_count += 1

            normalized.category_rule = rule_category
            normalized.category_llm = category_llm
            normalized.category_final = final_category
            normalized_rows.append(normalized)

        normalized_upserted = self._repository.upsert_normalized_transactions(normalized_rows)
        final_coverage_pct = (
            round(
                100.0
                * sum(
                    1
                    for row in normalized_rows
                    if row.category_final and row.category_final.strip()
                )
                / len(normalized_rows),
                2,
            )
            if normalized_rows
            else 0.0
        )

        return Phase2ProcessingSummary(
            rows_scanned=len(raw_rows),
            normalized_upserted=normalized_upserted,
            rule_assigned=rule_assigned,
            llm_fallback_count=llm_fallback_count,
            final_coverage_pct=final_coverage_pct,
        )


def _normalize_raw_row(raw: RawTransactionRecord) -> NormalizedTransactionRecord:
    payload = raw.raw_payload

    txn_date = str(payload.get("txn_date", "")).strip()
    amount = float(str(payload.get("amount", "0")).strip())
    merchant = _normalize_text(str(payload.get("merchant", "")), title_case=True)
    description = _normalize_text(str(payload.get("description", "")), title_case=False)
    account_id = _normalize_text(str(payload.get("account_id", "")), title_case=False).upper()

    txn_fingerprint = (
        f"{raw.raw_id}|{txn_date}|{amount:.2f}|{merchant}|{description}|{account_id}".lower()
    )
    txn_id = sha1(txn_fingerprint.encode("utf-8")).hexdigest()

    return NormalizedTransactionRecord(
        txn_id=txn_id,
        txn_date=txn_date,
        amount=f"{amount:.2f}",
        currency="USD",
        merchant=merchant,
        description=description,
        account_id=account_id,
        category_rule=None,
        category_llm=None,
        category_final="uncategorized",
        is_income=amount > 0,
        source_raw_id=raw.raw_id,
    )


def _normalize_text(value: str, title_case: bool) -> str:
    compact = re.sub(r"\s+", " ", value).strip()
    if title_case:
        return compact.title()
    return compact


def _categorize_with_rules(
    merchant: str,
    description: str,
    is_income: bool,
) -> tuple[str | None, float]:
    if is_income:
        return "income", 0.95

    combined = f"{merchant} {description}".lower()
    for category, keywords in RULE_CATEGORY_MAP.items():
        if any(keyword in combined for keyword in keywords):
            return category, 0.9

    return None, 0.0

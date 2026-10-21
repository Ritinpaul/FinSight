CREATE TABLE IF NOT EXISTS transactions_raw (
    id BIGSERIAL PRIMARY KEY,
    source_file TEXT NOT NULL,
    raw_payload JSONB NOT NULL,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_raw_ingested_at
    ON transactions_raw (ingested_at DESC);

CREATE TABLE IF NOT EXISTS transactions_normalized (
    txn_id TEXT PRIMARY KEY,
    txn_date DATE NOT NULL,
    amount NUMERIC(14, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    merchant TEXT NOT NULL,
    description TEXT NOT NULL,
    account_id TEXT NOT NULL,
    category_rule TEXT,
    category_llm TEXT,
    category_final TEXT NOT NULL,
    is_income BOOLEAN NOT NULL,
    source_raw_id BIGINT UNIQUE REFERENCES transactions_raw(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_normalized_txn_date
    ON transactions_normalized (txn_date DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_normalized_category_final
    ON transactions_normalized (category_final);

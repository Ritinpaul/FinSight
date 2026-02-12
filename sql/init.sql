CREATE TABLE IF NOT EXISTS transactions_raw (
    id BIGSERIAL PRIMARY KEY,
    source_file TEXT NOT NULL,
    raw_payload JSONB NOT NULL,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_raw_ingested_at
    ON transactions_raw (ingested_at DESC);

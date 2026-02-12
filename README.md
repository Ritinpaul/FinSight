# FinSight (Phase 1)

Phase 1 delivered:
- Project bootstrap with FastAPI, lint/test scaffolding, and Docker services.
- Health endpoint at GET /health.
- Raw ingestion endpoint at POST /ingest/transactions.
- CSV schema validation and raw payload persistence in PostgreSQL.
- Sample data generator for 50,000+ rows.

## Tech
- Python 3.12
- FastAPI
- PostgreSQL
- Grafana

## Local Setup
1. Create a virtual environment and install dependencies:
   - pip install -e ".[dev]"
2. Copy .env.example to .env if you want custom env values.
   - Optional: set API_HOST_PORT if your Windows machine reserves many low ports.
3. Start dependencies:
   - docker compose up -d postgres grafana api
4. Run API:
   - uvicorn app.main:app --reload

Docker API endpoint:
- http://localhost:18080

## API
- GET /health
- POST /ingest/transactions

## Generate 50k Sample Transactions
- python scripts/generate_sample_transactions.py --rows 50000

## Run Tests
- pytest

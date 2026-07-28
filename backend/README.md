# Orders dashboard (backend)

FastAPI backend for the orders dashboard lab. Follows the **RCSR** (Route ->
Controller -> Service -> Repository) architecture. For more details on **RCSR**, visit [x-py](https://github.com/xtillion/x-py). 

## Prerequisites

- Python 3.11+
- [uv](https://docs.astral.sh/uv/)

## Run (manual steps)

All commands run from this `backend/` directory.

```bash
# 1. Install dependencies (creates .venv)
uv sync --extra dev

# 2. Configure environment (defaults work for local dev)
cp .env.example .env

# 3. Start the API with hot reload
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The API is now on http://localhost:8000:

- **Swagger UI**: http://localhost:8000/docs
- **Health**: http://localhost:8000/api/health

## API

All routes are served under `/api` (the frontend's Vite proxy forwards `/api/*`
to the backend).

| Method | Path                      | Description                                   |
| ------ | ------------------------- | --------------------------------------------- |
| GET    | `/api/health`             | Liveness check                                |
| GET    | `/api/orders`             | List orders — `status`, `limit`, `offset`     |
| GET    | `/api/orders/{order_id}`  | Fetch one order (404 if unknown)              |
| GET    | `/api/orders/trends`      | Top products + category breakdown             |
| POST   | `/api/orders/upload`      | Upload an `.xlsx`; replaces the store         |

## Development

Run checks from the repo root with the shared `Makefile`:

```bash
make backend-format   # ruff format + autofix
make backend-lint     # ruff format --check + ruff check
make backend-test     # pytest
```

# Orders Dashboard — lab task runner
#
# One Makefile for the whole repo. Run every target from the repository root,
# e.g. `make install`, `make backend-test`, `make frontend-dev`.

BACKEND := backend
FRONTEND := frontend

.DEFAULT_GOAL := help

.PHONY: help install \
        backend-install backend-dev backend-format backend-lint backend-test \
        frontend-install frontend-dev frontend-build frontend-lint \
        format lint test

help:
	@echo "Orders Dashboard — make targets (run from the repo root):"
	@echo ""
	@echo "  install             Install backend + frontend dependencies"
	@echo ""
	@echo "  Backend (FastAPI, uv):"
	@echo "    backend-install   Install backend deps (uv sync --extra dev)"
	@echo "    backend-dev       Run the backend with hot reload on :8000"
	@echo "    backend-format    Format + autofix backend (ruff)"
	@echo "    backend-lint      Lint backend (ruff format --check + check)"
	@echo "    backend-test      Run backend tests (pytest)"
	@echo ""
	@echo "  Frontend (React, Vite, npm):"
	@echo "    frontend-install  Install frontend deps (npm install)"
	@echo "    frontend-dev      Run the Vite dev server"
	@echo "    frontend-build    Typecheck + production build"
	@echo "    frontend-lint     Lint frontend (oxlint)"
	@echo ""
	@echo "  Combined:"
	@echo "    format            Format all code"
	@echo "    lint              Lint everything"
	@echo "    test              Run all tests"

install: backend-install frontend-install

# ---- Backend (FastAPI, uv) ----

backend-install:
	cd $(BACKEND) && uv sync --extra dev

backend-dev:
	cd $(BACKEND) && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

backend-format:
	cd $(BACKEND) && uv run ruff format app/ tests/ && uv run ruff check app/ tests/ --fix

backend-lint:
	cd $(BACKEND) && uv run ruff format app/ tests/ --check && uv run ruff check app/ tests/

backend-test:
	cd $(BACKEND) && uv run pytest

# ---- Frontend (React, Vite, npm) ----

frontend-install:
	cd $(FRONTEND) && npm install

frontend-dev:
	cd $(FRONTEND) && npm run dev

frontend-build:
	cd $(FRONTEND) && npm run build

frontend-lint:
	cd $(FRONTEND) && npm run lint

# ---- Combined ----

format: backend-format

lint: backend-lint frontend-lint

test: backend-test

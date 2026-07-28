from pathlib import Path

import pytest
from fastapi.testclient import TestClient

REPO_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = REPO_ROOT / "data"


@pytest.fixture
def client(tmp_path, monkeypatch):
    """A TestClient whose orders cache points at an isolated temp file.

    Keeps tests from reading or clobbering the real ``data/orders_cache.parquet``.
    """
    from app.core.settings import get_settings

    settings = get_settings()
    monkeypatch.setattr(settings, "orders_cache_path", str(tmp_path / "orders_cache.parquet"))

    from app.main import app

    return TestClient(app)


@pytest.fixture
def small_orders_xlsx() -> bytes:
    return (DATA_DIR / "orders-small.xlsx").read_bytes()


def upload(client: TestClient, content: bytes):
    return client.post(
        "/api/orders/upload",
        files={
            "file": (
                "orders.xlsx",
                content,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )

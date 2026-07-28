from fastapi import FastAPI

from app.api.orders.routes import router as orders_router
from app.core.health_routes import router as health_router
from app.core.settings import get_settings


def register_routers(app: FastAPI) -> None:
    prefix = get_settings().api_prefix

    app.include_router(health_router, prefix=f"{prefix}/health", tags=["health"])
    app.include_router(orders_router, prefix=f"{prefix}/orders", tags=["orders"])

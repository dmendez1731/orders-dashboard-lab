from datetime import datetime

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.errors.error_handler import register_error_handlers
from app.core.logger import get_logger, init_logger
from app.core.router import register_routers
from app.core.settings import get_settings

settings = get_settings()
init_logger(settings)
logger = get_logger()

description = (
    f"<b>Environment:</b> {settings.environment}<br>"
    f"<b>Version:</b> {settings.api_version}<br>"
    f"<b>Starting Date:</b> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
)

app = FastAPI(
    title="Orders Dashboard API",
    description=description,
    openapi_url="/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    version=settings.api_version,
)

if settings.is_development:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
        allow_headers=["*"],
    )

register_routers(app)
register_error_handlers(app)

logger.info("app_initialized", environment=settings.environment, orders_cache_path=settings.orders_cache_path)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=settings.api_port)

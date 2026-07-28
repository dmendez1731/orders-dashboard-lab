from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # API Configuration
    api_version: str = Field(default="1.0.0")
    api_port: int = Field(default=8000)
    environment: str = Field(default="dev")

    # All routes are served under this prefix so the frontend's Vite proxy
    # (which forwards "/api/*" to the backend untouched) reaches them.
    api_prefix: str = Field(default="/api")

    # CORS Configuration
    cors_allowed_origins: list[str] = Field(default=[])

    # Logging Configuration
    log_level: str = Field(default="INFO")

    # Storage Configuration
    #
    # Orders currently live in a single flat file that is rewritten on every
    # upload and re-read on every request. This path is THE seam that moves to
    # Postgres on Day 2 — keep it configurable so the container can mount the
    # shared ``data/`` directory wherever it likes.
    #
    # The default is relative to the backend working directory (``backend/``),
    # which resolves to the repo-root ``data/`` directory when you run uvicorn
    # from there, as documented in the README.
    orders_cache_path: str = Field(default="../data/orders_cache.parquet")

    @property
    def is_development(self) -> bool:
        return self.environment.lower() in ["dev", "development", "local"]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() in ["prod", "production"]


_settings: AppSettings | None = None


def get_settings() -> AppSettings:
    global _settings
    if _settings is None:
        _settings = AppSettings()
    return _settings

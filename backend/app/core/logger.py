import inspect
import logging

import structlog
from structlog.types import FilteringBoundLogger

from app.core.settings import AppSettings


def init_logger(settings: AppSettings) -> None:
    is_dev = settings.is_development

    logging.basicConfig(
        format="%(message)s",
        level=settings.log_level,
        stream=None,  # Will use default (stdout)
    )

    logging.getLogger("uvicorn").setLevel(logging.WARNING)
    logging.getLogger("uvicorn.error").setLevel(logging.WARNING)
    logging.getLogger("uvicorn.access").setLevel(logging.INFO)

    shared_processors = [
        structlog.contextvars.merge_contextvars,
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
    ]

    if is_dev:
        # Development: colored console output for easy reading in the terminal.
        processors = [
            *shared_processors,
            structlog.processors.ExceptionRenderer(),
            structlog.dev.ConsoleRenderer(
                colors=True,
                pad_event_to=0,
                exception_formatter=structlog.dev.plain_traceback,
            ),
        ]
    else:
        # Production: logfmt for log aggregators.
        processors = [
            *shared_processors,
            structlog.processors.format_exc_info,
            structlog.processors.LogfmtRenderer(
                key_order=["timestamp", "level", "logger", "event"],
                drop_missing=True,
            ),
        ]

    structlog.configure(
        processors=processors,
        wrapper_class=structlog.stdlib.BoundLogger,
        context_class=dict,
        logger_factory=structlog.stdlib.LoggerFactory(),
        cache_logger_on_first_use=True,
    )


def get_logger(name: str | None = None) -> FilteringBoundLogger:
    if name is None:
        frame = inspect.currentframe().f_back
        name = frame.f_globals.get("__name__", __name__)

    return structlog.get_logger(name)

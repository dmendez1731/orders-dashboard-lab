from typing import Any


class AppError(Exception):
    def __init__(
        self,
        status_code: int = 500,
        error_code: str = "GENERIC_ERROR",
        message: str = "An error occurred",
        details: dict[str, Any] | None = None,
    ):
        self.status_code = status_code
        self.error_code = error_code
        self.message = message
        self.details = details or {}
        super().__init__(self.message)


# 4xx - Client Errors
class BadRequestError(AppError):
    def __init__(self, message: str = "Bad Request", details: dict[str, Any] | None = None):
        super().__init__(400, "BAD_REQUEST", message, details)


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource Not Found", details: dict[str, Any] | None = None):
        super().__init__(404, "NOT_FOUND", message, details)


class UnprocessableEntityError(AppError):
    def __init__(self, message: str = "Unprocessable Entity", details: dict[str, Any] | None = None):
        super().__init__(422, "UNPROCESSABLE_ENTITY", message, details)


# 5xx - Server Errors
class InternalServerError(AppError):
    def __init__(self, message: str = "Internal Server Error", details: dict[str, Any] | None = None):
        super().__init__(500, "INTERNAL_SERVER_ERROR", message, details)


class StorageError(AppError):
    """Raised by the repository when the flat-file store cannot be read/written.

    This is the flat-file analog of a ``DatabaseError``. When Day 2 repoints the
    repository to Postgres, this is the error that becomes ``DatabaseError``.
    """

    def __init__(self, message: str = "Storage Error", details: dict[str, Any] | None = None):
        super().__init__(500, "STORAGE_ERROR", message, details)

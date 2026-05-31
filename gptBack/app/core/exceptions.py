"""Application-level exceptions mapped to structured HTTP error responses."""

from typing import Any

from app.errors.codes import ErrorCode
from app.errors.messages import DEFAULT_ERROR_MESSAGES

# Default HTTP status per error code
_STATUS_BY_CODE: dict[ErrorCode, int] = {
    ErrorCode.VALIDATION_ERROR: 422,
    ErrorCode.MESSAGE_EMPTY: 422,
    ErrorCode.CONVERSATION_NOT_FOUND: 404,
    ErrorCode.OPENAI_NOT_CONFIGURED: 503,
    ErrorCode.OPENAI_UNAVAILABLE: 502,
    ErrorCode.OPENAI_EMPTY_RESPONSE: 502,
    ErrorCode.DATABASE_UNAVAILABLE: 503,
    ErrorCode.INTERNAL_ERROR: 500,
}


class AppError(Exception):
    """Raised by services; handled globally into { code, message, details? }."""

    def __init__(
        self,
        code: ErrorCode,
        *,
        message: str | None = None,
        status_code: int | None = None,
        details: dict[str, Any] | None = None,
    ) -> None:
        self.code = code
        self.message = message or DEFAULT_ERROR_MESSAGES[code]
        self.status_code = status_code if status_code is not None else _STATUS_BY_CODE[code]
        self.details = details
        super().__init__(self.message)

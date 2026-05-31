"""Register global exception handlers on the FastAPI app."""

import logging

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.exc import SQLAlchemyError

from app.core.exceptions import AppError
from app.errors.codes import ErrorCode
from app.errors.messages import DEFAULT_ERROR_MESSAGES
from app.errors.responses import ErrorResponse

logger = logging.getLogger(__name__)


def _error_payload(
    code: ErrorCode,
    message: str,
    details: dict | None = None,
) -> dict:
    body = ErrorResponse(code=code.value, message=message, details=details)
    return body.model_dump(exclude_none=True)


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(exc.code, exc.message, exc.details),
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        errors = exc.errors()
        for err in errors:
            loc = err.get("loc", ())
            msg = str(err.get("msg", "")).lower()
            if loc == ("body", "content") and "empty" in msg:
                return JSONResponse(
                    status_code=422,
                    content=_error_payload(
                        ErrorCode.MESSAGE_EMPTY,
                        DEFAULT_ERROR_MESSAGES[ErrorCode.MESSAGE_EMPTY],
                    ),
                )

        return JSONResponse(
            status_code=422,
            content=_error_payload(
                ErrorCode.VALIDATION_ERROR,
                DEFAULT_ERROR_MESSAGES[ErrorCode.VALIDATION_ERROR],
                details={"errors": jsonable_encoder(errors)},
            ),
        )

    @app.exception_handler(SQLAlchemyError)
    async def database_error_handler(
        _request: Request,
        exc: SQLAlchemyError,
    ) -> JSONResponse:
        logger.exception("Database error")
        return JSONResponse(
            status_code=503,
            content=_error_payload(
                ErrorCode.DATABASE_UNAVAILABLE,
                DEFAULT_ERROR_MESSAGES[ErrorCode.DATABASE_UNAVAILABLE],
            ),
        )

    @app.exception_handler(Exception)
    async def unhandled_error_handler(_request: Request, exc: Exception) -> JSONResponse:
        if isinstance(exc, StarletteHTTPException):
            raise exc
        logger.exception("Unhandled error: %s", exc)
        return JSONResponse(
            status_code=500,
            content=_error_payload(
                ErrorCode.INTERNAL_ERROR,
                DEFAULT_ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR],
            ),
        )

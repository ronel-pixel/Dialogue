"""Default English messages for each error code (safe to show to end users)."""

from app.errors.codes import ErrorCode

DEFAULT_ERROR_MESSAGES: dict[ErrorCode, str] = {
    ErrorCode.VALIDATION_ERROR: "The request data is invalid.",
    ErrorCode.MESSAGE_EMPTY: "Message cannot be empty.",
    ErrorCode.CONVERSATION_NOT_FOUND: "Conversation not found.",
    ErrorCode.OPENAI_NOT_CONFIGURED: "The chat service is not configured.",
    ErrorCode.OPENAI_UNAVAILABLE: "The chat service is temporarily unavailable. Please try again.",
    ErrorCode.OPENAI_EMPTY_RESPONSE: "The chat service returned an empty response.",
    ErrorCode.DATABASE_UNAVAILABLE: "The database is temporarily unavailable. Please try again.",
    ErrorCode.INTERNAL_ERROR: "An unexpected error occurred. Please try again.",
}

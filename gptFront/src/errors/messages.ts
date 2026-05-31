import { ErrorCode, type ErrorCode as ErrorCodeType } from './codes'

/** User-facing English messages for each API error code */
export const ERROR_USER_MESSAGES: Record<ErrorCodeType, string> = {
  [ErrorCode.VALIDATION_ERROR]: 'Please check your input and try again.',
  [ErrorCode.MESSAGE_EMPTY]: 'Message cannot be empty.',
  [ErrorCode.CONVERSATION_NOT_FOUND]:
    'This dialogue was not found. Start a new conversation.',
  [ErrorCode.OPENAI_NOT_CONFIGURED]:
    'The chat service is not configured. Please try again later.',
  [ErrorCode.OPENAI_UNAVAILABLE]:
    'The chat service is temporarily unavailable. Please try again.',
  [ErrorCode.OPENAI_EMPTY_RESPONSE]:
    'The chat service returned an empty response. Please try again.',
  [ErrorCode.DATABASE_UNAVAILABLE]:
    'Could not reach the server. Please try again in a moment.',
  [ErrorCode.INTERNAL_ERROR]: 'Something went wrong. Please try again.',
}

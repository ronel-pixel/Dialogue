/**
 * Stable API error codes — keep in sync with gptBack/app/errors/codes.py
 */
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MESSAGE_EMPTY: 'MESSAGE_EMPTY',
  CONVERSATION_NOT_FOUND: 'CONVERSATION_NOT_FOUND',
  OPENAI_NOT_CONFIGURED: 'OPENAI_NOT_CONFIGURED',
  OPENAI_UNAVAILABLE: 'OPENAI_UNAVAILABLE',
  OPENAI_EMPTY_RESPONSE: 'OPENAI_EMPTY_RESPONSE',
  DATABASE_UNAVAILABLE: 'DATABASE_UNAVAILABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode]

export function isErrorCode(value: string): value is ErrorCode {
  return Object.values(ErrorCode).includes(value as ErrorCode)
}

import { ApiError } from '../services/api/client'
import { isErrorCode } from './codes'
import { ERROR_USER_MESSAGES } from './messages'

/**
 * Resolve a short English message for the UI from an API or unknown error.
 */
export function getUserErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code && isErrorCode(error.code)) {
      return ERROR_USER_MESSAGES[error.code]
    }
    if (error.message) {
      return error.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return ERROR_USER_MESSAGES.INTERNAL_ERROR
}

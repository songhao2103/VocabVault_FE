import { isAxiosError, isCancel } from 'axios'
import type { ApiErrorKind } from '../types/api.types'
import { AppError, isAppError } from '../types/app-error'
import { getApiContract } from './api-contract'
import { DEFAULT_ERROR_MESSAGES } from './error-messages'

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 400 || status === 422) return 'validation'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not_found'
  if (status === 409 || status === 412) return 'conflict'
  if (status === 408) return 'timeout'
  if (status >= 500) return 'server'
  if (status >= 400) return 'business'
  return 'unknown'
}

/** Kinds where the backend's own message is safe and useful to show. */
const BACKEND_MESSAGE_KINDS: readonly ApiErrorKind[] = [
  'validation',
  'business',
  'conflict',
  'not_found',
]

/**
 * Converts anything thrown by the HTTP layer into an `AppError`.
 * Server (5xx) and unknown errors always get a generic message: technical
 * details stay in `cause` for logging, never in the UI.
 */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error

  if (isCancel(error)) {
    return new AppError({
      kind: 'cancelled',
      message: DEFAULT_ERROR_MESSAGES.cancelled,
      cause: error,
    })
  }

  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new AppError({
        kind: 'timeout',
        message: DEFAULT_ERROR_MESSAGES.timeout,
        cause: error,
      })
    }
    if (!error.response) {
      return new AppError({
        kind: 'network',
        message: DEFAULT_ERROR_MESSAGES.network,
        cause: error,
      })
    }

    const { status, data } = error.response
    const parsed = getApiContract().parseError(data)
    let kind = kindFromStatus(status)
    // 400 without field errors is a business rule violation, not a form error.
    if (kind === 'validation' && !parsed.fieldErrors) kind = 'business'

    const message =
      BACKEND_MESSAGE_KINDS.includes(kind) && parsed.message
        ? parsed.message
        : DEFAULT_ERROR_MESSAGES[kind]

    return new AppError({
      kind,
      status,
      message,
      code: parsed.code,
      fieldErrors: parsed.fieldErrors,
      traceId: parsed.traceId,
      cause: error,
    })
  }

  return new AppError({ kind: 'unknown', message: DEFAULT_ERROR_MESSAGES.unknown, cause: error })
}

/** Safe message for display from any thrown value. */
export function getErrorMessage(error: unknown): string {
  return toAppError(error).message
}

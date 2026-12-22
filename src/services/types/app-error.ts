import type { ApiErrorKind, FieldErrors } from './api.types'

export interface AppErrorOptions {
  kind: ApiErrorKind
  message: string
  status?: number
  code?: string
  fieldErrors?: FieldErrors
  traceId?: string
  cause?: unknown
}

/**
 * The only error type that leaves the API layer. Components and hooks never
 * see raw Axios errors, status codes are interpreted once here.
 */
export class AppError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string
  readonly fieldErrors?: FieldErrors
  readonly traceId?: string

  constructor({ kind, message, status, code, fieldErrors, traceId, cause }: AppErrorOptions) {
    super(message, { cause })
    this.name = 'AppError'
    this.kind = kind
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
    this.traceId = traceId
  }

  get isValidation() {
    return this.kind === 'validation'
  }

  get isAuthError() {
    return this.kind === 'unauthorized' || this.kind === 'forbidden'
  }

  /** Errors worth retrying automatically (transient). */
  get isRetryable() {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server'
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

export function isAppErrorKind<K extends ApiErrorKind>(
  error: unknown,
  kind: K,
): error is AppError & { kind: K } {
  return isAppError(error) && error.kind === kind
}

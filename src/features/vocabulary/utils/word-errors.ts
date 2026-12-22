import { AppError, isAppError } from '@/services'

/**
 * Re-targets an error of a *child* endpoint onto the editor form:
 * - validation keys of `PUT /word-senses/{id}` (`vietnameseMeaning`) become
 *   `senses.2.vietnameseMeaning`;
 * - listed conflict codes (e.g. `WordForm.BaseExists`) become a field error on
 *   `conflictField`, so the form highlights the field instead of a toast.
 */
export function toFieldError(
  error: unknown,
  pathPrefix: string,
  conflicts: Record<string, string> = {},
): unknown {
  if (!isAppError(error)) return error
  const prefix = pathPrefix ? `${pathPrefix}.` : ''

  if (error.kind === 'validation' && error.fieldErrors) {
    const fieldErrors = Object.fromEntries(
      Object.entries(error.fieldErrors).map(([path, messages]) => [`${prefix}${path}`, messages]),
    )
    return new AppError({
      kind: error.kind,
      message: error.message,
      status: error.status,
      code: error.code,
      traceId: error.traceId,
      fieldErrors,
      cause: error,
    })
  }

  const field = error.code ? conflicts[error.code] : undefined
  if (field) {
    return new AppError({
      kind: 'validation',
      message: error.message,
      status: error.status,
      code: error.code,
      traceId: error.traceId,
      fieldErrors: { [`${prefix}${field}`]: [error.message] },
      cause: error,
    })
  }
  return error
}

/** Runs `action`, re-targeting its error with `toFieldError`. */
export async function atPath<T>(
  pathPrefix: string,
  action: () => Promise<T>,
  conflicts?: Record<string, string>,
): Promise<T> {
  try {
    return await action()
  } catch (error) {
    throw toFieldError(error, pathPrefix, conflicts)
  }
}

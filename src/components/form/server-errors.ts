import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { isAppError } from '@/services/types/app-error'

export const SERVER_ERROR_KEY = 'root.server' as const

/**
 * Maps backend validation errors (AppError.fieldErrors, already normalized to
 * camelCase paths) onto form fields. Errors for fields that are not in the
 * form, and non-validation errors, go to `errors.root.server`.
 *
 * @returns true when the error was a validation error and has been applied.
 */
export function applyServerErrors<TFieldValues extends FieldValues, TContext, TTransformed>(
  form: UseFormReturn<TFieldValues, TContext, TTransformed>,
  error: unknown,
): boolean {
  if (!isAppError(error)) return false

  if (error.kind !== 'validation' || !error.fieldErrors) {
    form.setError(SERVER_ERROR_KEY, { type: error.kind, message: error.message })
    return false
  }

  const registered = new Set(Object.keys(flatten(form.getValues())))
  const unmatched: string[] = []
  let focused = false

  Object.entries(error.fieldErrors).forEach(([path, messages]) => {
    const message = messages.join(' ')
    if (registered.has(path)) {
      form.setError(
        path as Path<TFieldValues>,
        { type: 'server', message },
        { shouldFocus: !focused },
      )
      focused = true
    } else {
      unmatched.push(message)
    }
  })

  if (unmatched.length > 0 || !focused) {
    form.setError(SERVER_ERROR_KEY, {
      type: 'validation',
      message: unmatched.join(' ') || error.message,
    })
  }
  return true
}

/** { a: { b: 1 }, c: [ { d: 2 } ] } → { 'a': .., 'a.b': 1, 'c': .., 'c.0': .., 'c.0.d': 2 } */
function flatten(
  value: unknown,
  prefix = '',
  out: Record<string, unknown> = {},
): Record<string, unknown> {
  if (
    value !== null &&
    typeof value === 'object' &&
    !(value instanceof Date) &&
    !(value instanceof File)
  ) {
    Object.entries(value).forEach(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key
      out[path] = child
      flatten(child, path, out)
    })
  }
  return out
}

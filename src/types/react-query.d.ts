import '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import type { AppError } from '@/services/types/app-error'

/** Typed meta + error for every query/mutation in the app. */
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: AppError
    queryMeta: {
      /** Do not toast background refetch errors for this query. */
      silent?: boolean
    }
    mutationMeta: {
      /** Do not toast errors (caller handles them, e.g. form validation). */
      silent?: boolean
      /** Toast shown on success. */
      successMessage?: string
      /** Query keys to invalidate when the mutation settles successfully. */
      invalidates?: readonly QueryKey[]
    }
  }
}

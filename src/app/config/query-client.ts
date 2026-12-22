import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { appToast } from '@/components/common/app-toast'
import { isAppError } from '@/services/types/app-error'

const MAX_RETRIES = 2

/**
 * Global server-state policy:
 * - Retry only transient errors (network/timeout/5xx), never 4xx.
 * - Query errors: first load → shown inline by the page (AppErrorState);
 *   background refetch failures → toast (unless `meta.silent`).
 * - Mutation errors → toast, except validation errors (forms map them to
 *   fields) and auth errors (handled by the session flow).
 * - `meta.invalidates` / `meta.successMessage` give declarative mutations.
 */
export function createQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.meta?.silent || error.kind === 'unauthorized' || error.kind === 'cancelled')
          return
        if (query.state.data !== undefined) appToast.error(error)
      },
    }),
    mutationCache: new MutationCache({
      onSuccess: async (_data, _variables, _context, mutation) => {
        if (mutation.meta?.successMessage) appToast.success(mutation.meta.successMessage)
        const keys = mutation.meta?.invalidates
        if (keys)
          await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
      },
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent) return
        if (
          error.kind === 'validation' ||
          error.kind === 'unauthorized' ||
          error.kind === 'cancelled'
        )
          return
        appToast.error(error)
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) =>
          isAppError(error) && error.isRetryable && failureCount < MAX_RETRIES,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
      },
      mutations: { retry: false },
    },
  })
  return queryClient
}

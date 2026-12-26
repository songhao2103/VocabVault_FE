import { queryOptions } from '@tanstack/react-query'
import type { WordSummary } from '@/features/vocabulary'
import { createQueryKeys } from '@/lib/query'
import { apiClient } from '@/services'

export interface DashboardStats {
  totalWords: number
  unlearnedWords: number
  /** Added in the last 7 days, learned or not. */
  newWords: number
}

const dashboardKeys = createQueryKeys('dashboard')

/**
 * Words only change on other pages (or devices): reloading each time the
 * dashboard opens keeps it right without any invalidation from there.
 */
export const dashboardQueries = {
  stats: () =>
    queryOptions({
      queryKey: dashboardKeys.custom('stats'),
      queryFn: ({ signal }) => apiClient.get<DashboardStats>('/dashboard/stats', { signal }),
      refetchOnMount: 'always',
    }),
  /** Oldest first. `limit`: 1 to 50. */
  unlearnedWords: (limit: number) =>
    queryOptions({
      queryKey: dashboardKeys.custom('unlearned-words', limit),
      queryFn: ({ signal }) =>
        apiClient.get<WordSummary[]>('/dashboard/unlearned-words', { params: { limit }, signal }),
      refetchOnMount: 'always',
    }),
}

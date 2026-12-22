import { queryOptions } from '@tanstack/react-query'
import { createQueryKeys } from '@/lib/query'
import { apiClient } from '@/services'

export interface DashboardSummary {
  totalUsers: number
  activeUsers: number
  lockedUsers: number
  newUsersThisMonth: number
  storageUsedPercent: number
}

const dashboardKeys = createQueryKeys('dashboard')

export const dashboardQueries = {
  summary: () =>
    queryOptions({
      queryKey: dashboardKeys.custom('summary'),
      queryFn: ({ signal }) => apiClient.get<DashboardSummary>('/dashboard/summary', { signal }),
    }),
}

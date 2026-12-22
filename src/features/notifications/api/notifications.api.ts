import { createQueryKeys } from '@/lib/query'
import { apiClient } from '@/services'
import type { Notification } from '../types'

export const NOTIFICATION_ENDPOINTS = {
  list: '/notifications',
  readAll: '/notifications/read-all',
} as const

export const notificationKeys = createQueryKeys('notifications')

export const notificationsApi = {
  list: (signal?: AbortSignal) =>
    apiClient.get<Notification[]>(NOTIFICATION_ENDPOINTS.list, { signal }),
  markAllRead: () => apiClient.post<void>(NOTIFICATION_ENDPOINTS.readAll),
}

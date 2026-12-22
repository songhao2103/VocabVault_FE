import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { AppNotification } from '@/components/common'
import { notificationKeys, notificationsApi } from '../api/notifications.api'
import type { Notification } from '../types'

const POLL_INTERVAL = 60_000

export function NotificationCenter() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const key = notificationKeys.lists()

  const { data = [], isPending } = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => notificationsApi.list(signal),
    refetchInterval: POLL_INTERVAL,
    // Polling failures should not spam toasts.
    meta: { silent: true },
  })

  const markAllRead = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Notification[]>(key)
      queryClient.setQueryData<Notification[]>(key, (old) =>
        old?.map((item) => ({ ...item, isRead: true })),
      )
      return { previous }
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })

  return (
    <AppNotification
      loading={isPending}
      items={data.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.message,
        createdAt: item.createdAt,
        read: item.isRead,
      }))}
      onMarkAllRead={() => markAllRead.mutate()}
      onItemClick={(item) => {
        const link = data.find((n) => n.id === item.id)?.link
        if (link) navigate(link)
      }}
    />
  )
}

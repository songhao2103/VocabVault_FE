import { Bell, CheckCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { formatRelative } from '@/utils/date'
import { AppButton } from './app-button'
import { AppEmptyState } from './app-empty-state'

export interface AppNotificationItem {
  id: string
  title: ReactNode
  description?: ReactNode
  createdAt: string | Date
  read?: boolean
  icon?: ReactNode
}

export interface AppNotificationProps {
  items: readonly AppNotificationItem[]
  onItemClick?: (item: AppNotificationItem) => void
  onMarkAllRead?: () => void
  /** Footer action, e.g. link to the notifications page. */
  footer?: ReactNode
  loading?: boolean
  className?: string
}

/**
 * Notification center (bell + list). Data-source agnostic: feed it from a
 * query, a websocket, or a store.
 */
export function AppNotification({
  items,
  onItemClick,
  onMarkAllRead,
  footer,
  loading,
  className,
}: AppNotificationProps) {
  const unread = items.filter((item) => !item.read).length
  return (
    <Popover>
      <PopoverTrigger asChild>
        <AppButton
          variant="ghost"
          size="icon"
          aria-label={`Thông báo (${unread} chưa đọc)`}
          className={cn('relative', className)}
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </AppButton>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Thông báo</p>
          {onMarkAllRead && unread > 0 && (
            <AppButton variant="ghost" size="xs" leftIcon={<CheckCheck />} onClick={onMarkAllRead}>
              Đánh dấu đã đọc
            </AppButton>
          )}
        </div>
        {items.length === 0 && !loading ? (
          <AppEmptyState icon={<Bell />} title="Không có thông báo" className="py-8" />
        ) : (
          <ScrollArea className="max-h-96">
            <ul className="divide-y">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onItemClick?.(item)}
                    className={cn(
                      'flex w-full gap-3 px-4 py-3 text-left hover:bg-accent',
                      !item.read && 'bg-primary/5',
                    )}
                  >
                    {item.icon && (
                      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">
                        {item.icon}
                      </span>
                    )}
                    <span className="grid flex-1 gap-0.5">
                      <span className={cn('text-sm', !item.read && 'font-medium')}>
                        {item.title}
                      </span>
                      {item.description && (
                        <span className="text-xs text-muted-foreground">{item.description}</span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatRelative(item.createdAt)}
                      </span>
                    </span>
                    {!item.read && (
                      <span
                        className="mt-1.5 size-2 rounded-full bg-primary"
                        aria-label="Chưa đọc"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
        {footer && <div className="border-t p-2">{footer}</div>}
      </PopoverContent>
    </Popover>
  )
}

import { RefreshCw, ServerCrash, ShieldX, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { toAppError } from '@/services/api/error-mapper'
import { cn } from '@/lib/utils'
import { AppButton } from './app-button'

export interface AppErrorStateProps {
  /** Any thrown value: mapped to a safe, user-facing message. */
  error?: unknown
  title?: ReactNode
  description?: ReactNode
  onRetry?: () => void
  className?: string
}

/** Standard error display for failed queries/sections. Never shows stack traces. */
export function AppErrorState({
  error,
  title,
  description,
  onRetry,
  className,
}: AppErrorStateProps) {
  const appError = error === undefined ? undefined : toAppError(error)
  const Icon =
    appError?.kind === 'network' ? WifiOff : appError?.kind === 'forbidden' ? ShieldX : ServerCrash

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-4 py-10 text-center',
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <Icon className="size-6" />
      </div>
      <div className="grid gap-1">
        <p className="font-medium">{title ?? 'Không thể tải dữ liệu'}</p>
        <p className="max-w-md text-sm text-muted-foreground">
          {description ?? appError?.message ?? 'Đã có lỗi xảy ra. Vui lòng thử lại.'}
        </p>
        {appError?.traceId && (
          <p className="text-xs text-muted-foreground">Mã tra cứu: {appError.traceId}</p>
        )}
      </div>
      {onRetry && (
        <AppButton variant="outline" size="sm" leftIcon={<RefreshCw />} onClick={onRetry}>
          Thử lại
        </AppButton>
      )}
    </div>
  )
}

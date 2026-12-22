import { RefreshCw, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppButton } from '@/components/common'
import { cn } from '@/lib/utils'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'

export interface AiCheckPanelProps {
  title: ReactNode
  pending: boolean
  pendingText: string
  error: unknown
  onRetry: () => void
  onClose: () => void
  /** The input changed since the check: offer to check again. */
  stale?: boolean
  onRecheck?: () => void
  tone?: 'success' | 'warning' | 'neutral'
  children?: ReactNode
}

/** Frame of an inline AI check result (loading / error / result + close). */
export function AiCheckPanel({
  title,
  pending,
  pendingText,
  error,
  onRetry,
  onClose,
  stale,
  onRecheck,
  tone = 'neutral',
  children,
}: AiCheckPanelProps) {
  if (pending) return <AiPending text={pendingText} onCancel={onClose} />
  if (error) {
    return (
      <div className="grid gap-2">
        <AiErrorAlert error={error} onRetry={onRetry} />
        <AppButton
          size="xs"
          variant="ghost"
          className="justify-self-start"
          leftIcon={<X />}
          onClick={onClose}
        >
          Đóng
        </AppButton>
      </div>
    )
  }
  if (!children) return null
  return (
    <div
      className={cn(
        'grid gap-2 rounded-lg border p-3 text-sm',
        tone === 'success' && 'border-success/40 bg-success/5',
        tone === 'warning' && 'border-warning/40 bg-warning/5',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{title}</span>
        <div className="ml-auto flex gap-1">
          {stale && onRecheck && (
            <AppButton size="xs" variant="ghost" leftIcon={<RefreshCw />} onClick={onRecheck}>
              Kiểm tra lại
            </AppButton>
          )}
          <AppButton size="icon-xs" variant="ghost" aria-label="Đóng kết quả" onClick={onClose}>
            <X />
          </AppButton>
        </div>
      </div>
      {stale && (
        <p className="text-xs text-muted-foreground">Nội dung đã thay đổi sau lần kiểm tra này.</p>
      )}
      {children}
    </div>
  )
}

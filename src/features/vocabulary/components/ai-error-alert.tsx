import { RefreshCw } from 'lucide-react'
import { AppAlert, AppButton } from '@/components/common'
import { describeAiError } from '../utils/ai-errors'

export interface AiErrorAlertProps {
  error: unknown
  /** Manual retry (shown only for transient errors). */
  onRetry?: () => void
  retrying?: boolean
  className?: string
}

/** Inline error of an AI call, with "Thử lại" when it makes sense. */
export function AiErrorAlert({ error, onRetry, retrying, className }: AiErrorAlertProps) {
  const view = describeAiError(error)
  return (
    <AppAlert
      variant="error"
      title={view.title}
      className={className}
      action={
        view.retryable && onRetry ? (
          <AppButton
            size="sm"
            variant="outline"
            leftIcon={<RefreshCw />}
            loading={retrying}
            onClick={onRetry}
          >
            Thử lại
          </AppButton>
        ) : undefined
      }
    >
      {view.message}
    </AppAlert>
  )
}

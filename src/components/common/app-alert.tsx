import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

export type AppAlertVariant = 'info' | 'success' | 'warning' | 'error' | 'neutral'

const VARIANT = {
  info: { ui: 'info', icon: Info },
  success: { ui: 'success', icon: CheckCircle2 },
  warning: { ui: 'warning', icon: TriangleAlert },
  error: { ui: 'destructive', icon: AlertCircle },
  neutral: { ui: 'default', icon: Info },
} as const

export interface AppAlertProps {
  variant?: AppAlertVariant
  title?: ReactNode
  children?: ReactNode
  icon?: ReactNode | false
  onClose?: () => void
  action?: ReactNode
  className?: string
}

export function AppAlert({
  variant = 'info',
  title,
  children,
  icon,
  onClose,
  action,
  className,
}: AppAlertProps) {
  const config = VARIANT[variant]
  const Icon = config.icon
  return (
    <Alert variant={config.ui} className={cn(onClose && 'pr-10', className)}>
      {icon === false ? null : (icon ?? <Icon />)}
      {title && <AlertTitle>{title}</AlertTitle>}
      {(children || action) && (
        <AlertDescription>
          {children}
          {action && <div className="mt-2">{action}</div>}
        </AlertDescription>
      )}
      {onClose && (
        <button
          type="button"
          aria-label="Đóng"
          onClick={onClose}
          className="absolute top-3 right-3 opacity-70 hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      )}
    </Alert>
  )
}

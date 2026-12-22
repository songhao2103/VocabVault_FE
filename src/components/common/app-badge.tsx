import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type AppBadgeVariant =
  'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning' | 'info'

export interface AppBadgeProps {
  variant?: AppBadgeVariant
  /** Shows a colored dot before the label. */
  dot?: boolean
  icon?: ReactNode
  className?: string
  children: ReactNode
}

const DOT_COLOR: Record<AppBadgeVariant, string> = {
  default: 'bg-primary-foreground',
  secondary: 'bg-muted-foreground',
  outline: 'bg-muted-foreground',
  destructive: 'bg-white',
  success: 'bg-success',
  warning: 'bg-warning',
  info: 'bg-info',
}

export function AppBadge({ variant = 'default', dot, icon, className, children }: AppBadgeProps) {
  return (
    <Badge variant={variant} className={className}>
      {dot && <span className={cn('size-1.5 rounded-full', DOT_COLOR[variant])} aria-hidden />}
      {icon}
      {children}
    </Badge>
  )
}

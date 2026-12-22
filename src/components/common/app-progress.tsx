import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { clamp } from '@/utils/number'

const INDICATOR = {
  primary: '[&>[data-slot=progress-indicator]]:bg-primary',
  success: '[&>[data-slot=progress-indicator]]:bg-success',
  warning: '[&>[data-slot=progress-indicator]]:bg-warning',
  destructive: '[&>[data-slot=progress-indicator]]:bg-destructive',
} as const

export interface AppProgressProps {
  value: number
  max?: number
  variant?: keyof typeof INDICATOR
  showLabel?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export function AppProgress({
  value,
  max = 100,
  variant = 'primary',
  showLabel,
  size = 'md',
  className,
}: AppProgressProps) {
  const percent = max > 0 ? clamp((value / max) * 100, 0, 100) : 0
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Progress
        value={percent}
        aria-valuenow={Math.round(percent)}
        className={cn(size === 'sm' ? 'h-1.5' : 'h-2.5', INDICATOR[variant])}
      />
      {showLabel && (
        <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
          {Math.round(percent)}%
        </span>
      )}
    </div>
  )
}

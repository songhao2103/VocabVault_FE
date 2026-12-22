import type { ComponentProps } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

export interface AppTextareaProps extends ComponentProps<'textarea'> {
  invalid?: boolean
  /** Shows "n/maxLength" under the field when `maxLength` is set. */
  showCount?: boolean
}

export function AppTextarea({
  invalid,
  showCount,
  maxLength,
  className,
  value,
  ...props
}: AppTextareaProps) {
  const length = typeof value === 'string' ? value.length : 0
  return (
    <div className="grid w-full gap-1">
      <Textarea
        aria-invalid={invalid || undefined}
        maxLength={maxLength}
        value={value}
        className={cn('min-h-20', className)}
        {...props}
      />
      {showCount && maxLength !== undefined && (
        <span className="justify-self-end text-xs text-muted-foreground tabular-nums">
          {length}/{maxLength}
        </span>
      )}
    </div>
  )
}

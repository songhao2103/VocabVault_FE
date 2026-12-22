import { X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface AppInputProps extends Omit<ComponentProps<'input'>, 'size'> {
  invalid?: boolean
  /** Icon/text rendered inside the input, on the left. */
  startAdornment?: ReactNode
  /** Icon/text rendered inside the input, on the right. */
  endAdornment?: ReactNode
  /** Shows a clear button when the input has a value. */
  onClear?: () => void
  containerClassName?: string
}

/**
 * @example
 * <AppInput placeholder="Tìm kiếm" startAdornment={<Search />} onClear={() => setQ('')} />
 */
export function AppInput({
  invalid,
  startAdornment,
  endAdornment,
  onClear,
  className,
  containerClassName,
  value,
  ...props
}: AppInputProps) {
  const showClear = onClear !== undefined && value !== undefined && value !== '' && !props.disabled
  const hasEnd = Boolean(endAdornment) || showClear

  if (!startAdornment && !hasEnd) {
    return (
      <Input aria-invalid={invalid || undefined} className={className} value={value} {...props} />
    )
  }

  return (
    <div className={cn('relative flex w-full items-center', containerClassName)}>
      {startAdornment && (
        <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground [&_svg]:size-4">
          {startAdornment}
        </span>
      )}
      <Input
        aria-invalid={invalid || undefined}
        className={cn(startAdornment && 'pl-9', hasEnd && 'pr-9', className)}
        value={value}
        {...props}
      />
      {hasEnd && (
        <span className="absolute right-3 flex items-center gap-1 text-muted-foreground [&_svg]:size-4">
          {showClear && (
            <button
              type="button"
              aria-label="Xoá"
              onClick={onClear}
              className="rounded-sm hover:text-foreground"
            >
              <X />
            </button>
          )}
          {endAdornment}
        </span>
      )}
    </div>
  )
}

import { useId, type ReactNode } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export interface AppCheckboxProps {
  checked?: boolean | 'indeterminate'
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  disabled?: boolean
  invalid?: boolean
  id?: string
  name?: string
  className?: string
  'aria-label'?: string
  onBlur?: () => void
}

export function AppCheckbox({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  invalid,
  id,
  name,
  className,
  'aria-label': ariaLabel,
  onBlur,
}: AppCheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const control = (
    <Checkbox
      id={inputId}
      name={name}
      checked={checked}
      onCheckedChange={(value) => onCheckedChange?.(value === true)}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      aria-label={ariaLabel}
      onBlur={onBlur}
    />
  )
  if (!label && !description) return control

  return (
    <div className={cn('flex items-start gap-2', className)}>
      <span className="pt-0.5">{control}</span>
      <div className="grid gap-1">
        {label && (
          <Label htmlFor={inputId} className="font-normal">
            {label}
          </Label>
        )}
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}

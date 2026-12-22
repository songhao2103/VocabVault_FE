import { useId, type ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

export interface AppSwitchProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  'aria-label'?: string
}

export function AppSwitch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled,
  id,
  name,
  className,
  'aria-label': ariaLabel,
}: AppSwitchProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const control = (
    <Switch
      id={inputId}
      name={name}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={ariaLabel}
    />
  )
  if (!label && !description) return control
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <div className="grid gap-1">
        {label && <Label htmlFor={inputId}>{label}</Label>}
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {control}
    </div>
  )
}

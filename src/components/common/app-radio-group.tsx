import { useId } from 'react'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import type { Option } from '@/types/common'

export interface AppRadioGroupProps {
  options: readonly Option[]
  value?: string
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
  invalid?: boolean
  name?: string
  className?: string
  'aria-label'?: string
}

export function AppRadioGroup({
  options,
  value,
  onValueChange,
  orientation = 'vertical',
  disabled,
  invalid,
  name,
  className,
  'aria-label': ariaLabel,
}: AppRadioGroupProps) {
  const baseId = useId()
  return (
    <RadioGroup
      value={value ?? ''}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
      orientation={orientation}
      aria-invalid={invalid || undefined}
      aria-label={ariaLabel}
      className={cn(
        orientation === 'horizontal' ? 'flex flex-wrap gap-4' : 'grid gap-2',
        className,
      )}
    >
      {options.map((option) => {
        const itemId = `${baseId}-${option.value}`
        return (
          <div key={option.value} className="flex items-start gap-2">
            <RadioGroupItem
              id={itemId}
              value={String(option.value)}
              disabled={option.disabled}
              className="mt-0.5"
            />
            <div className="grid gap-0.5">
              <Label htmlFor={itemId} className="font-normal">
                {option.label}
              </Label>
              {option.description && (
                <p className="text-xs text-muted-foreground">{option.description}</p>
              )}
            </div>
          </div>
        )
      })}
    </RadioGroup>
  )
}

/** Alias kept for naming consistency with the component catalogue. */
export const AppRadio = AppRadioGroup

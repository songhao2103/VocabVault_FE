import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { Option } from '@/types/common'

export interface AppSelectOptionGroup {
  label: string
  options: Option[]
}

export interface AppSelectProps {
  options: readonly Option[] | readonly AppSelectOptionGroup[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  id?: string
  name?: string
  size?: 'sm' | 'md'
  className?: string
  contentClassName?: string
  onBlur?: () => void
  'aria-label'?: string
}

function isGrouped(options: AppSelectProps['options']): options is readonly AppSelectOptionGroup[] {
  return options.length > 0 && 'options' in (options[0] as object)
}

function renderOptions(options: readonly Option[]) {
  return options.map((option) => (
    <SelectItem key={option.value} value={String(option.value)} disabled={option.disabled}>
      {option.label}
    </SelectItem>
  ))
}

/**
 * @example
 * <AppSelect options={[{ label: 'Hoạt động', value: 'active' }]} value={status} onValueChange={setStatus} />
 */
export function AppSelect({
  options,
  value,
  onValueChange,
  placeholder = 'Chọn...',
  disabled,
  invalid,
  id,
  name,
  size = 'md',
  className,
  contentClassName,
  onBlur,
  'aria-label': ariaLabel,
}: AppSelectProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
      onOpenChange={(open) => !open && onBlur?.()}
    >
      <SelectTrigger
        id={id}
        size={size === 'sm' ? 'sm' : 'default'}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        className={cn('w-full', className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        {isGrouped(options)
          ? options.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel>{group.label}</SelectLabel>
                {renderOptions(group.options)}
              </SelectGroup>
            ))
          : renderOptions(options as readonly Option[])}
      </SelectContent>
    </Select>
  )
}

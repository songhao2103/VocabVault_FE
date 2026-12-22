import { CalendarIcon, X } from 'lucide-react'
import { useState } from 'react'
import { vi } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { DATE_FORMAT } from '@/constants/app'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/date'

export interface AppDatePickerProps {
  value?: Date | null
  onChange?: (value: Date | undefined) => void
  placeholder?: string
  /** date-fns format pattern for the trigger label. */
  displayFormat?: string
  minDate?: Date
  maxDate?: Date
  disabled?: boolean
  invalid?: boolean
  clearable?: boolean
  id?: string
  className?: string
  onBlur?: () => void
}

/**
 * @example
 * <AppDatePicker value={date} onChange={setDate} maxDate={new Date()} clearable />
 */
export function AppDatePicker({
  value,
  onChange,
  placeholder = 'Chọn ngày',
  displayFormat = DATE_FORMAT,
  minDate,
  maxDate,
  disabled,
  invalid,
  clearable = true,
  id,
  className,
  onBlur,
}: AppDatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = value ?? undefined

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onBlur?.()
      }}
    >
      <div className={cn('relative w-full', className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid || undefined}
            className={cn(
              'w-full justify-start font-normal',
              !selected && 'text-muted-foreground',
              clearable && selected && 'pr-9',
            )}
          >
            <CalendarIcon />
            {selected ? formatDate(selected, displayFormat) : placeholder}
          </Button>
        </PopoverTrigger>
        {clearable && selected && !disabled && (
          <button
            type="button"
            aria-label="Xoá ngày"
            onClick={() => onChange?.(undefined)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={vi}
          selected={selected}
          defaultMonth={selected}
          captionLayout="dropdown"
          disabled={[
            ...(minDate ? [{ before: minDate }] : []),
            ...(maxDate ? [{ after: maxDate }] : []),
          ]}
          onSelect={(date) => {
            onChange?.(date)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

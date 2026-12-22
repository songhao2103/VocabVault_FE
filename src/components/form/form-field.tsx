import { useId, type ReactNode } from 'react'
import {
  useController,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'
import { cn } from '@/lib/utils'
import { FormDescription, FormLabel, FormMessage } from './form-parts'

/** Props shared by every Form* field component. */
export interface BaseFormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
> {
  control: Control<TFieldValues, unknown, TTransformed>
  name: TName
  label?: ReactNode
  description?: ReactNode
  required?: boolean
  disabled?: boolean
  className?: string
  /** Put label and control on one row (checkbox/switch style). */
  horizontal?: boolean
}

export interface FormFieldRenderContext<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: ControllerFieldState
  /** id to put on the control so the label targets it. */
  id: string
  invalid: boolean
  /** aria-describedby value linking description + error. */
  describedBy: string | undefined
}

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
> extends BaseFormFieldProps<TFieldValues, TName, TTransformed> {
  render: (context: FormFieldRenderContext<TFieldValues, TName>) => ReactNode
}

/**
 * Generic field: label + control + description + error, fully typed by `name`.
 * Use it directly for custom controls; prefer FormInput/FormSelect/... otherwise.
 *
 * @example
 * <FormField control={form.control} name="manager" label="Quản lý"
 *   render={({ field, invalid }) => <UserSelector value={field.value} onChange={field.onChange} invalid={invalid} />} />
 */
export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  className,
  horizontal,
  render,
}: FormFieldProps<TFieldValues, TName, TTransformed>) {
  const { field, fieldState } = useController({ control, name, disabled })
  const id = useId()
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = fieldState.error ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined
  const invalid = Boolean(fieldState.error)

  const control_ = render({ field, fieldState, id, invalid, describedBy })

  return (
    // content-start: in a form grid, a taller neighbour (description/error) must not stretch this field's rows.
    <div className={cn('grid content-start gap-2', className)} data-invalid={invalid || undefined}>
      {horizontal ? (
        <div className="flex items-center justify-between gap-4">
          {label && (
            <FormLabel htmlFor={id} required={required} invalid={invalid}>
              {label}
            </FormLabel>
          )}
          {control_}
        </div>
      ) : (
        <>
          {label && (
            <FormLabel htmlFor={id} required={required} invalid={invalid}>
              {label}
            </FormLabel>
          )}
          {control_}
        </>
      )}
      {description && <FormDescription id={descriptionId}>{description}</FormDescription>}
      <FormMessage id={errorId}>{fieldState.error?.message}</FormMessage>
    </div>
  )
}

import type { FieldPath, FieldValues } from 'react-hook-form'
import { AppCheckbox } from '@/components/common/app-checkbox'
import { AppDatePicker, type AppDatePickerProps } from '@/components/common/app-date-picker'
import { AppInput, type AppInputProps } from '@/components/common/app-input'
import { AppRadioGroup } from '@/components/common/app-radio-group'
import { AppSelect, type AppSelectProps } from '@/components/common/app-select'
import { AppSwitch } from '@/components/common/app-switch'
import { AppTextarea, type AppTextareaProps } from '@/components/common/app-textarea'
import type { Option } from '@/types/common'
import { FormField, type BaseFormFieldProps } from './form-field'

type InputPassThrough = Omit<
  AppInputProps,
  'name' | 'value' | 'onChange' | 'onBlur' | 'defaultValue' | 'disabled' | 'id' | 'required'
>

/** Text-like input. `type="number"` stores a number (or undefined when empty). */
export function FormInput<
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
  ...inputProps
}: BaseFormFieldProps<TFieldValues, TName, TTransformed> & InputPassThrough) {
  const numeric = inputProps.type === 'number'
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      render={({ field, id, invalid, describedBy }) => (
        <AppInput
          {...inputProps}
          id={id}
          name={field.name}
          ref={field.ref}
          disabled={field.disabled}
          invalid={invalid}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          value={field.value ?? ''}
          onBlur={field.onBlur}
          onChange={(event) => {
            const raw = event.target.value
            field.onChange(numeric ? (raw === '' ? undefined : event.target.valueAsNumber) : raw)
          }}
          onClear={inputProps.onClear ? () => field.onChange(numeric ? undefined : '') : undefined}
        />
      )}
    />
  )
}

export function FormTextarea<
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
  ...textareaProps
}: BaseFormFieldProps<TFieldValues, TName, TTransformed> &
  Omit<
    AppTextareaProps,
    'name' | 'value' | 'onChange' | 'onBlur' | 'disabled' | 'id' | 'required'
  >) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      render={({ field, id, invalid, describedBy }) => (
        <AppTextarea
          {...textareaProps}
          id={id}
          name={field.name}
          ref={field.ref}
          disabled={field.disabled}
          invalid={invalid}
          aria-describedby={describedBy}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

export function FormSelect<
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
  ...selectProps
}: BaseFormFieldProps<TFieldValues, TName, TTransformed> &
  Omit<
    AppSelectProps,
    'value' | 'onValueChange' | 'onBlur' | 'disabled' | 'id' | 'name' | 'invalid'
  >) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      render={({ field, id, invalid }) => (
        <AppSelect
          {...selectProps}
          id={id}
          name={field.name}
          disabled={field.disabled}
          invalid={invalid}
          value={field.value ?? ''}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

export function FormCheckbox<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  className,
}: BaseFormFieldProps<TFieldValues, TName, TTransformed>) {
  return (
    <FormField
      control={control}
      name={name}
      disabled={disabled}
      className={className}
      render={({ field, id, invalid }) => (
        <AppCheckbox
          id={id}
          name={field.name}
          label={label}
          description={description}
          disabled={field.disabled}
          invalid={invalid}
          checked={Boolean(field.value)}
          onCheckedChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

export function FormSwitch<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
  TTransformed = TFieldValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  className,
}: BaseFormFieldProps<TFieldValues, TName, TTransformed>) {
  return (
    <FormField
      control={control}
      name={name}
      disabled={disabled}
      className={className}
      render={({ field, id }) => (
        <AppSwitch
          id={id}
          name={field.name}
          label={label}
          description={description}
          disabled={field.disabled}
          checked={Boolean(field.value)}
          onCheckedChange={field.onChange}
        />
      )}
    />
  )
}

export function FormRadioGroup<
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
  options,
  orientation,
}: BaseFormFieldProps<TFieldValues, TName, TTransformed> & {
  options: readonly Option[]
  orientation?: 'horizontal' | 'vertical'
}) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      render={({ field, invalid }) => (
        <AppRadioGroup
          name={field.name}
          options={options}
          orientation={orientation}
          disabled={field.disabled}
          invalid={invalid}
          value={field.value ?? ''}
          onValueChange={field.onChange}
          aria-label={typeof label === 'string' ? label : undefined}
        />
      )}
    />
  )
}

export function FormDatePicker<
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
  ...pickerProps
}: BaseFormFieldProps<TFieldValues, TName, TTransformed> &
  Omit<AppDatePickerProps, 'value' | 'onChange' | 'onBlur' | 'disabled' | 'id' | 'invalid'>) {
  return (
    <FormField
      control={control}
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      render={({ field, id, invalid }) => (
        <AppDatePicker
          {...pickerProps}
          id={id}
          disabled={field.disabled}
          invalid={invalid}
          value={field.value ?? undefined}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  )
}

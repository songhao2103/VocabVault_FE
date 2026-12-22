import type { ReactNode } from 'react'
import { FormProvider, useFormContext, type FieldValues, type UseFormReturn } from 'react-hook-form'
import { AppAlert } from '@/components/common/app-alert'
import { AppButton, type AppButtonProps } from '@/components/common/app-button'
import { cn } from '@/lib/utils'
import { applyServerErrors } from './server-errors'

export interface AppFormProps<TFieldValues extends FieldValues, TTransformed> {
  form: UseFormReturn<TFieldValues, unknown, TTransformed>
  /** Receives the schema *output*. Throwing an AppError maps server errors onto fields. */
  onSubmit: (values: TTransformed) => unknown
  children: ReactNode
  id?: string
  className?: string
  /** Reset to the submitted values after success (keeps "dirty" tracking accurate). */
  resetOnSuccess?: boolean
  /** Show the root/server error banner at the top (default true). */
  showRootError?: boolean
}

/**
 * <form> + FormProvider + submit handling + server validation mapping.
 *
 * @example
 * <AppForm form={form} onSubmit={(values) => createUser.mutateAsync(values)}>
 *   <FormInput control={form.control} name="email" label="Email" required />
 *   <FormSubmitButton>Lưu</FormSubmitButton>
 * </AppForm>
 */
export function AppForm<TFieldValues extends FieldValues, TTransformed>({
  form,
  onSubmit,
  children,
  id,
  className,
  resetOnSuccess,
  showRootError = true,
}: AppFormProps<TFieldValues, TTransformed>) {
  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root')
    try {
      await onSubmit(values)
      if (resetOnSuccess) form.reset(form.getValues())
    } catch (error) {
      // Field-level server errors go to fields; everything else to root.
      applyServerErrors(form, error)
    }
  })

  return (
    <FormProvider {...form}>
      <form id={id} noValidate onSubmit={handleSubmit} className={cn('grid gap-4', className)}>
        {showRootError && <FormRootError />}
        {children}
      </form>
    </FormProvider>
  )
}

/** Displays `errors.root.server` (non-field server errors). */
export function FormRootError({ className }: { className?: string }) {
  const { formState } = useFormContext()
  const message = formState.errors.root?.server?.message
  if (!message) return null
  return (
    <AppAlert variant="error" className={className}>
      {message}
    </AppAlert>
  )
}

/** Submit button bound to the surrounding form's submitting state. */
export function FormSubmitButton({ children = 'Lưu', ...props }: Omit<AppButtonProps, 'type'>) {
  const { formState } = useFormContext()
  return (
    <AppButton type="submit" loading={formState.isSubmitting} {...props}>
      {children}
    </AppButton>
  )
}

/** Resets the surrounding form to its default values. */
export function FormResetButton({
  children = 'Đặt lại',
  ...props
}: Omit<AppButtonProps, 'type' | 'onClick'>) {
  const { reset, formState } = useFormContext()
  return (
    <AppButton
      type="button"
      variant="outline"
      disabled={formState.isSubmitting}
      onClick={() => reset()}
      {...props}
    >
      {children}
    </AppButton>
  )
}

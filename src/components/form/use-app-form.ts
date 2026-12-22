import { zodResolver } from '@hookform/resolvers/zod'
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form'
import type { z } from 'zod'

export interface UseAppFormOptions<TInput extends FieldValues, TOutput> extends Omit<
  UseFormProps<TInput, unknown, TOutput>,
  'resolver' | 'defaultValues'
> {
  /** Zod schema: its input type types the fields, its output type types `onSubmit`. */
  schema: z.ZodType<TOutput, TInput>
  defaultValues?: DefaultValues<TInput>
}

export type AppFormReturn<TInput extends FieldValues, TOutput = TInput> = UseFormReturn<
  TInput,
  unknown,
  TOutput
>

/**
 * `useForm` pre-wired with Zod. Input type (what fields hold) and output type
 * (what `onSubmit` receives, after coercion/transform) both come from the schema.
 *
 * Validation timing: first on submit, then live on change. Blur-triggered
 * validation (`onTouched`) is avoided on purpose: error messages appearing on
 * blur shift layouts (centered dialogs) and can swallow the click on Save.
 *
 * @example
 * const form = useAppForm({ schema: userSchema, defaultValues: { name: '' } })
 */
export function useAppForm<TInput extends FieldValues, TOutput>({
  schema,
  defaultValues,
  mode = 'onSubmit',
  reValidateMode = 'onChange',
  ...options
}: UseAppFormOptions<TInput, TOutput>): AppFormReturn<TInput, TOutput> {
  return useForm<TInput, unknown, TOutput>({
    resolver: zodResolver(schema),
    defaultValues,
    mode,
    reValidateMode,
    ...options,
  })
}

import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { renderWithProviders, screen, waitFor } from '@/test/test-utils'
import { AppError } from '@/services/types/app-error'
import { AppForm, FormSubmitButton } from './app-form'
import { FormInput } from './form-controls'
import { useAppForm } from './use-app-form'

const schema = z.object({
  email: z.email('Email không hợp lệ'),
  age: z.coerce.number().int().min(18, 'Phải đủ 18 tuổi'),
})

function TestForm({ onSubmit }: { onSubmit: (values: z.output<typeof schema>) => unknown }) {
  const form = useAppForm({ schema, defaultValues: { email: '', age: undefined } })
  return (
    <AppForm form={form} onSubmit={onSubmit}>
      <FormInput control={form.control} name="email" label="Email" required />
      <FormInput control={form.control} name="age" label="Tuổi" type="number" />
      <FormSubmitButton>Gửi</FormSubmitButton>
    </AppForm>
  )
}

describe('Form system', () => {
  it('shows client-side validation errors linked to inputs', async () => {
    const onSubmit = vi.fn()
    const { user } = renderWithProviders(<TestForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/email/i), 'bad')
    await user.type(screen.getByLabelText('Tuổi'), '12')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    expect(await screen.findByText('Email không hợp lệ')).toBeInTheDocument()
    expect(screen.getByText('Phải đủ 18 tuổi')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits typed output (number coerced)', async () => {
    const onSubmit = vi.fn()
    const { user } = renderWithProviders(<TestForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/email/i), 'a@b.co')
    await user.type(screen.getByLabelText('Tuổi'), '30')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'a@b.co', age: 30 }))
  })

  it('maps server validation errors onto fields and unknown fields to the root', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new AppError({
        kind: 'validation',
        status: 400,
        message: 'Dữ liệu không hợp lệ',
        fieldErrors: { email: ['Email đã tồn tại'], 'address.city': ['Thiếu thành phố'] },
      }),
    )
    const { user } = renderWithProviders(<TestForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/email/i), 'a@b.co')
    await user.type(screen.getByLabelText('Tuổi'), '30')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    expect(await screen.findByText('Email đã tồn tại')).toBeInTheDocument()
    expect(screen.getByText('Thiếu thành phố')).toBeInTheDocument()
  })

  it('shows business errors in the root alert', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new AppError({ kind: 'business', message: 'Tài khoản bị khoá' }))
    const { user } = renderWithProviders(<TestForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText(/email/i), 'a@b.co')
    await user.type(screen.getByLabelText('Tuổi'), '30')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    expect(await screen.findByText('Tài khoản bị khoá')).toBeInTheDocument()
  })
})

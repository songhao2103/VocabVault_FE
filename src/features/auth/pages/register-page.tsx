import { UserPlus } from 'lucide-react'
import { AppCard } from '@/components/common'
import { AppForm, FormInput, FormSubmitButton, useAppForm } from '@/components/form'
import { ROUTE_PATHS } from '@/constants/routes'
import { AuthSwitchLink } from '../components/auth-switch-link'
import { GoogleSignIn } from '../components/google-sign-in'
import { useRegister } from '../hooks/use-auth-mutations'
import { registerSchema } from '../schemas/register.schema'

/**
 * Registering also signs the user in: `GuestRoute` then redirects to
 * `?redirect=` (or home), exactly like the login page.
 */
export function RegisterPage() {
  const register = useRegister()
  const form = useAppForm({
    schema: registerSchema,
    defaultValues: { userName: '', email: '', password: '', confirmPassword: '' },
  })

  return (
    <AppCard title="Đăng ký" description="Tạo tài khoản mới để bắt đầu">
      <div className="grid gap-4">
        <AppForm form={form} onSubmit={(values) => register.mutateAsync(values)}>
          <FormInput
            control={form.control}
            name="userName"
            label="Tên hiển thị"
            autoComplete="name"
            autoFocus
            required
          />
          <FormInput
            control={form.control}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
          />
          <FormInput
            control={form.control}
            name="password"
            label="Mật khẩu"
            description="Tối thiểu 8 ký tự"
            type="password"
            autoComplete="new-password"
            required
          />
          <FormInput
            control={form.control}
            name="confirmPassword"
            label="Nhập lại mật khẩu"
            type="password"
            autoComplete="new-password"
            required
          />
          <FormSubmitButton fullWidth leftIcon={<UserPlus />}>
            Đăng ký
          </FormSubmitButton>
        </AppForm>
        <GoogleSignIn text="signup_with" />
        <AuthSwitchLink question="Đã có tài khoản?" label="Đăng nhập" to={ROUTE_PATHS.login} />
      </div>
    </AppCard>
  )
}

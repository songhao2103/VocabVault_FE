import { LogIn } from 'lucide-react'
import { AppCard } from '@/components/common'
import { AppForm, FormInput, FormSubmitButton, useAppForm } from '@/components/form'
import { ROUTE_PATHS } from '@/constants/routes'
import { env } from '@/lib/env'
import { AuthSwitchLink } from '../components/auth-switch-link'
import { DemoAccounts } from '../components/demo-accounts'
import { GoogleSignIn } from '../components/google-sign-in'
import { useLogin } from '../hooks/use-auth-mutations'
import { loginSchema } from '../schemas/login.schema'

/**
 * After a successful login the session becomes authenticated and `GuestRoute`
 * redirects to `?redirect=` (or home): no navigation code needed here.
 * Server validation errors (`error.details.Email` / `Password`) land on the
 * matching fields through AppForm.
 */
export function LoginPage() {
  const login = useLogin()
  const form = useAppForm({
    schema: loginSchema,
    defaultValues: { email: '', password: '' },
  })

  return (
    <AppCard title="Đăng nhập" description="Nhập thông tin tài khoản để tiếp tục">
      <div className="grid gap-4">
        {env.enableMockApi && (
          <DemoAccounts
            onPick={(email, password) => {
              form.setValue('email', email, { shouldValidate: true })
              form.setValue('password', password, { shouldValidate: true })
            }}
          />
        )}
        <AppForm form={form} onSubmit={(values) => login.mutateAsync(values)}>
          <FormInput
            control={form.control}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            autoFocus
            required
          />
          <FormInput
            control={form.control}
            name="password"
            label="Mật khẩu"
            type="password"
            autoComplete="current-password"
            required
          />
          <FormSubmitButton fullWidth leftIcon={<LogIn />}>
            Đăng nhập
          </FormSubmitButton>
        </AppForm>
        <GoogleSignIn text="signin_with" />
        <AuthSwitchLink question="Chưa có tài khoản?" label="Đăng ký" to={ROUTE_PATHS.register} />
      </div>
    </AppCard>
  )
}

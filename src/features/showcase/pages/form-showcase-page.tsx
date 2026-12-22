import { z } from 'zod'
import { AppAlert, AppCard, appToast, PageContainer } from '@/components/common'
import {
  AppForm,
  FormCheckbox,
  FormDatePicker,
  FormField,
  FormInput,
  FormRadioGroup,
  FormResetButton,
  FormSelect,
  FormSubmitButton,
  FormSwitch,
  FormTextarea,
  useAppForm,
} from '@/components/form'
import { UserSelector, type User } from '@/features/users'
import { AppError } from '@/services'
import { matchField, v } from '@/utils/validation'

const schema = z
  .object({
    fullName: v.requiredString('Họ tên'),
    email: v.email(),
    phone: v.phoneVN().optional().or(z.literal('')),
    salary: v.positiveNumber('Lương'),
    birthday: v.requiredDate('Ngày sinh'),
    city: v.requiredSelect('Tỉnh/thành'),
    gender: z.enum(['male', 'female', 'other']),
    manager: z.custom<User>(
      (value) => value !== null && value !== undefined,
      'Vui lòng chọn người quản lý',
    ),
    bio: v.optionalString(300),
    password: v.password(),
    confirmPassword: z.string(),
    newsletter: z.boolean(),
    agree: z.boolean().refine(Boolean, 'Bạn cần đồng ý điều khoản'),
  })
  .superRefine(matchField('password', 'confirmPassword', 'Mật khẩu xác nhận không khớp'))

type Output = z.output<typeof schema>

/** Simulates an ASP.NET Core ValidationProblemDetails response for a field. */
async function fakeSubmit(values: Output) {
  await new Promise((resolve) => setTimeout(resolve, 700))
  if (values.email.endsWith('@taken.com')) {
    throw new AppError({
      kind: 'validation',
      status: 400,
      message: 'Dữ liệu không hợp lệ',
      fieldErrors: {
        email: ['Email này đã được sử dụng (lỗi từ server)'],
        'address.street': ['Lỗi trên trường không có trong form'],
      },
    })
  }
  if (values.fullName.toLowerCase() === 'error') {
    throw new AppError({
      kind: 'business',
      status: 400,
      message: 'Không thể lưu hồ sơ: tài khoản đang bị khoá (lỗi nghiệp vụ).',
    })
  }
}

export function FormShowcasePage() {
  const form = useAppForm({
    schema,
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      salary: undefined,
      birthday: undefined,
      city: '',
      gender: 'male',
      bio: '',
      password: '',
      confirmPassword: '',
      newsletter: true,
      agree: false,
    },
  })

  return (
    <PageContainer
      title="Form System"
      description="React Hook Form + Zod, các field chuẩn hoá và mapping lỗi validation từ backend"
      width="narrow"
    >
      <AppAlert variant="info" title="Thử nghiệm">
        Nhập email kết thúc bằng <code>@taken.com</code> để mô phỏng lỗi validation từ server, hoặc
        họ tên <code>error</code> để mô phỏng lỗi nghiệp vụ.
      </AppAlert>
      <AppCard>
        <AppForm
          form={form}
          onSubmit={async (values) => {
            await fakeSubmit(values)
            appToast.success('Đã lưu hồ sơ', {
              description: `${values.fullName} · ${values.manager.displayName}`,
            })
            form.reset()
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput control={form.control} name="fullName" label="Họ tên" required />
            <FormInput control={form.control} name="email" label="Email" type="email" required />
            <FormInput control={form.control} name="phone" label="Số điện thoại" />
            <FormInput
              control={form.control}
              name="salary"
              label="Lương (VND)"
              type="number"
              required
              min={0}
            />
            <FormDatePicker
              control={form.control}
              name="birthday"
              label="Ngày sinh"
              required
              maxDate={new Date()}
            />
            <FormSelect
              control={form.control}
              name="city"
              label="Tỉnh/thành"
              required
              options={[
                { label: 'Hà Nội', value: 'hn' },
                { label: 'Hồ Chí Minh', value: 'hcm' },
                { label: 'Đà Nẵng', value: 'dn' },
              ]}
            />
            <FormField
              control={form.control}
              name="manager"
              label="Người quản lý (EntitySelector + infinite query)"
              required
              className="sm:col-span-2"
              render={({ field, id, invalid }) => (
                <UserSelector
                  id={id}
                  value={field.value}
                  onChange={(user) => field.onChange(user ?? undefined)}
                  invalid={invalid}
                />
              )}
            />
            <FormInput
              control={form.control}
              name="password"
              label="Mật khẩu"
              type="password"
              required
              autoComplete="new-password"
            />
            <FormInput
              control={form.control}
              name="confirmPassword"
              label="Xác nhận mật khẩu"
              type="password"
              required
              autoComplete="new-password"
            />
          </div>
          <FormRadioGroup
            control={form.control}
            name="gender"
            label="Giới tính"
            orientation="horizontal"
            options={[
              { label: 'Nam', value: 'male' },
              { label: 'Nữ', value: 'female' },
              { label: 'Khác', value: 'other' },
            ]}
          />
          <FormTextarea
            control={form.control}
            name="bio"
            label="Giới thiệu"
            maxLength={300}
            showCount
            description="Tối đa 300 ký tự"
          />
          <FormSwitch
            control={form.control}
            name="newsletter"
            label="Nhận bản tin"
            description="Gửi email hàng tuần"
          />
          <FormCheckbox
            control={form.control}
            name="agree"
            label="Tôi đồng ý với điều khoản sử dụng"
          />
          <div className="flex justify-end gap-2">
            <FormResetButton />
            <FormSubmitButton>Lưu hồ sơ</FormSubmitButton>
          </div>
        </AppForm>
      </AppCard>
    </PageContainer>
  )
}

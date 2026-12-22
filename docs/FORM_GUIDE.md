# Hướng dẫn xây dựng form

Stack: **React Hook Form** + **Zod** (`@hookform/resolvers`), bọc trong `@/components/form`.

## 1. Form tối thiểu

```tsx
import { z } from 'zod'
import { AppForm, FormInput, FormSubmitButton, useAppForm } from '@/components/form'
import { v } from '@/utils/validation'

const schema = z.object({
  name: v.requiredString('Tên', 150),
  email: v.email(),
})

export function ContactForm() {
  const createContact = useCreateContact()
  const form = useAppForm({ schema, defaultValues: { name: '', email: '' } })

  return (
    <AppForm form={form} onSubmit={(values) => createContact.mutateAsync(values)}>
      <FormInput control={form.control} name="name" label="Tên" required />
      <FormInput control={form.control} name="email" label="Email" type="email" required />
      <FormSubmitButton>Lưu</FormSubmitButton>
    </AppForm>
  )
}
```

`AppForm` lo các việc:

- `<form noValidate>` + `FormProvider`;
- gọi `onSubmit` với **output** của schema (sau transform/coerce);
- nếu `onSubmit` throw `AppError` kind `validation`: **tự gắn lỗi vào đúng field** (focus field lỗi đầu tiên). Lỗi field không có trong form và lỗi khác (business, conflict, ...) hiện ở banner đầu form (`errors.root.server`);
- `resetOnSuccess`: reset về giá trị vừa submit, để `isDirty` phản ánh đúng.

> Vì vậy `onSubmit` phải **trả về promise** của mutation (`mutateAsync`), không dùng `mutate`.

## 2. `useAppForm`

```ts
const form = useAppForm({ schema, defaultValues, ...useFormOptions })
```

- Type của field lấy từ `z.input<typeof schema>`; type nhận trong `onSubmit` lấy từ `z.output<typeof schema>`.
- Validate lần đầu khi **submit**, sau đó validate theo **onChange**. Không dùng `onBlur/onTouched`, vì thông báo lỗi bật ra lúc blur làm lệch layout (dialog căn giữa) và có thể "nuốt" cú click vào nút Lưu.
- Luôn truyền đủ `defaultValues`: chuỗi rỗng cho text, `undefined` cho date/select.

## 3. Controls có sẵn

| Control          | Bọc             | Props riêng                                                            |
| ---------------- | --------------- | ---------------------------------------------------------------------- |
| `FormInput`      | `AppInput`      | mọi prop của input (`type`, `placeholder`, `autoComplete`, adornments) |
| `FormTextarea`   | `AppTextarea`   | `rows`, `maxLength`, `showCount`                                       |
| `FormSelect`     | `AppSelect`     | `options`, `placeholder`                                               |
| `FormCheckbox`   | `AppCheckbox`   | (label nằm cạnh ô)                                                     |
| `FormSwitch`     | `AppSwitch`     |                                                                        |
| `FormRadioGroup` | `AppRadioGroup` | `options`, `orientation`                                               |
| `FormDatePicker` | `AppDatePicker` | `minDate`, `maxDate`                                                   |

Props chung: `control`, `name` (có type theo schema), `label`, `description`, `required` (dấu `*`), `disabled`, `className`, `horizontal`.

Mỗi field tự lo: liên kết label với control, `aria-invalid`, `aria-describedby` (mô tả + lỗi), và hiển thị lỗi.

## 4. Control tuỳ biến: `FormField`

```tsx
<FormField
  control={form.control}
  name="managerId"
  label="Quản lý"
  render={({ field, id, invalid }) => (
    <UserSelector id={id} value={field.value} onChange={field.onChange} invalid={invalid} />
  )}
/>
```

## 5. Validation helpers (`@/utils/validation`)

| Helper                                        | Ý nghĩa                                             |
| --------------------------------------------- | --------------------------------------------------- |
| `v.requiredString(label, max)`                | trim, bắt buộc, giới hạn độ dài                     |
| `v.optionalString(max)`                       |                                                     |
| `v.email(label)`                              |                                                     |
| `v.phoneVN(label)`                            | số điện thoại Việt Nam                              |
| `v.password(min)`                             | tối thiểu `min` ký tự, có chữ hoa, chữ thường và số |
| `v.number(label)` / `v.positiveNumber(label)` | ép kiểu từ input                                    |
| `v.requiredDate(label)`                       |                                                     |
| `v.requiredSelect(label)`                     | select bắt buộc (chuỗi rỗng là lỗi)                 |
| `matchField(field, confirmField, msg)`        | dùng với `.superRefine(...)` cho xác nhận mật khẩu  |
| `emptyToUndefined(values)`                    | đổi `''` thành `undefined` trước khi gửi API        |

Message mặc định bằng tiếng Việt.

## 6. Form tạo/sửa dùng chung

Xem mẫu `src/features/users/schemas/user.schema.ts` + `components/user-form-dialog.tsx`:

```ts
const base = z.object({ ... })
export const createUserSchema = base.extend({ userName: ..., password: v.password() })
export const editUserSchema = base.extend({ userName: z.string(), password: z.string() }) // cùng shape

export function getUserFormSchema(mode: 'create' | 'edit'): z.ZodType<UserFormOutput, UserFormValues> {
  return mode === 'create' ? createUserSchema : editUserSchema
}

// Mapper tách biệt form ↔ DTO
export const toCreateUserDto = (values: UserFormOutput): CreateUserDto => ...
export const userToFormValues = (user: User): UserFormValues => ...
```

Form trong dialog:

```tsx
<AppDialog
  preventClose={form.formState.isSubmitting}
  footer={
    <AppButton type="submit" form="user-form" loading={form.formState.isSubmitting}>
      Lưu
    </AppButton>
  }
>
  <AppForm
    id="user-form"
    form={form}
    onSubmit={async (values) => {
      await save(values)
      close()
    }}
  >
    ...
  </AppForm>
</AppDialog>
```

Khi dialog mở cho bản ghi khác: `useEffect(() => { if (open) form.reset(toFormValues(entity)) }, [open, entity])`.

## 7. Lỗi từ server

Backend trả `ValidationProblemDetails`:

```json
{ "status": 400, "errors": { "Email": ["Email đã tồn tại"], "Address.City": ["Bắt buộc"] } }
```

Kết quả: field `email` và `address.city` hiển thị lỗi; không có toast (QueryClient bỏ qua lỗi `validation`). Muốn tự xử lý thì gọi `applyServerErrors(form, error)`.

## 8. Checklist

- [ ] Schema nằm trong `features/<x>/schemas/`; mapper form ↔ DTO tách riêng.
- [ ] `defaultValues` đầy đủ.
- [ ] `onSubmit` trả về `mutateAsync(...)`.
- [ ] Không tự toast lỗi; chỉ khai báo `meta.successMessage` trên mutation.
- [ ] Dialog: `preventClose` khi đang submit; nút submit dùng `form="<id>"` nếu nằm ngoài `<form>`.

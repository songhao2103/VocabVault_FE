import { z } from 'zod'
import { matchField, v } from '@/utils/validation'

/** Mirrors the backend validation of `POST /api/Auth/register`. */
export const registerSchema = z
  .object({
    userName: v.requiredString('Tên hiển thị', 150),
    email: v.email().pipe(z.string().max(255, 'Email tối đa 255 ký tự')),
    password: z.string().min(1, 'Mật khẩu là bắt buộc').min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu'),
  })
  .superRefine(matchField('password', 'confirmPassword', 'Mật khẩu nhập lại không khớp'))

export type RegisterFormValues = z.infer<typeof registerSchema>

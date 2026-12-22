import { z } from 'zod'
import { v } from '@/utils/validation'

/** Mirrors the backend validation: email required + valid, password ≥ 8 chars. */
export const loginSchema = z.object({
  email: v.email(),
  password: z.string().min(1, 'Mật khẩu là bắt buộc').min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

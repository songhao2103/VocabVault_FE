import { z } from 'zod'

/**
 * Reusable Zod building blocks with Vietnamese messages.
 * Compose these in feature schemas instead of repeating rules.
 */
export const v = {
  requiredString: (label = 'Trường này', max = 255) =>
    z
      .string({ error: `${label} là bắt buộc` })
      .trim()
      .min(1, `${label} là bắt buộc`)
      .max(max, `${label} tối đa ${max} ký tự`),

  optionalString: (max = 255) =>
    z.string().trim().max(max, `Tối đa ${max} ký tự`).optional().or(z.literal('')),

  email: (label = 'Email') =>
    z
      .string({ error: `${label} là bắt buộc` })
      .trim()
      .min(1, `${label} là bắt buộc`)
      .pipe(z.email(`${label} không hợp lệ`)),

  /** Vietnamese mobile numbers: 0xxxxxxxxx or +84xxxxxxxxx */
  phoneVN: (label = 'Số điện thoại') =>
    z
      .string()
      .trim()
      .regex(/^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/, `${label} không hợp lệ`),

  password: (min = 8) =>
    z
      .string()
      .min(min, `Mật khẩu tối thiểu ${min} ký tự`)
      .regex(/[A-Z]/, 'Mật khẩu cần ít nhất 1 chữ hoa')
      .regex(/[a-z]/, 'Mật khẩu cần ít nhất 1 chữ thường')
      .regex(/\d/, 'Mật khẩu cần ít nhất 1 chữ số'),

  /** Number input that may arrive as a string from <input>. */
  number: (label = 'Giá trị') =>
    z.coerce
      .number({ error: `${label} phải là số` })
      .refine(Number.isFinite, `${label} phải là số`),

  positiveNumber: (label = 'Giá trị') =>
    z.coerce.number({ error: `${label} phải là số` }).positive(`${label} phải lớn hơn 0`),

  requiredDate: (label = 'Ngày') => z.date({ error: `${label} là bắt buộc` }),

  requiredSelect: (label = 'Lựa chọn') =>
    z
      .string({ error: `Vui lòng chọn ${label.toLowerCase()}` })
      .min(1, `Vui lòng chọn ${label.toLowerCase()}`),
}

/** Refinement helper: makes `confirmField` equal `field`. */
export function matchField<T extends Record<string, unknown>>(
  field: keyof T & string,
  confirmField: keyof T & string,
  message = 'Giá trị xác nhận không khớp',
) {
  return (data: T, ctx: z.RefinementCtx) => {
    if (data[field] !== data[confirmField]) {
      ctx.addIssue({ code: 'custom', message, path: [confirmField] })
    }
  }
}

/** Converts '' to undefined: useful before sending optional fields to the API. */
export function emptyToUndefined<T extends Record<string, unknown>>(values: T): T {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value === '' ? undefined : value]),
  ) as T
}

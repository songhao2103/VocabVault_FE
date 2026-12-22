import { toAppError } from '@/services'

/** Backend `error.code` values of the AI endpoints (AI.md §5). */
export const AI_ERROR_CODES = {
  validation: 'Validation.Failed',
  contentBlocked: 'Ai.ContentBlocked',
  rateLimited: 'Ai.RateLimited',
  unavailable: 'Ai.Unavailable',
  invalidResponse: 'Ai.InvalidResponse',
  notConfigured: 'Ai.NotConfigured',
  forbidden: 'Auth.Forbidden',
} as const

export interface AiErrorView {
  title: string
  message: string
  /** Offer a manual "Thử lại" button (never retried automatically). */
  retryable: boolean
}

/** What to show for a failed AI call. */
export function describeAiError(error: unknown): AiErrorView {
  const appError = toAppError(error)
  switch (appError.code) {
    case AI_ERROR_CODES.validation: {
      const messages = Object.values(appError.fieldErrors ?? {}).flat()
      return {
        title: 'Dữ liệu không hợp lệ',
        message: messages.length > 0 ? messages.join(' ') : appError.message,
        retryable: false,
      }
    }
    case AI_ERROR_CODES.contentBlocked:
      return {
        title: 'Không xử lý được nội dung này',
        message: `${appError.message} Vui lòng nhập nội dung khác.`,
        retryable: false,
      }
    case AI_ERROR_CODES.rateLimited:
      return {
        title: 'AI đang quá tải',
        message: appError.message || 'Vui lòng thử lại sau vài giây.',
        retryable: true,
      }
    case AI_ERROR_CODES.unavailable:
    case AI_ERROR_CODES.invalidResponse:
      return {
        title: 'AI chưa trả lời được',
        message: 'Dịch vụ AI tạm thời gặp sự cố, vui lòng thử lại.',
        retryable: true,
      }
    case AI_ERROR_CODES.notConfigured:
      return {
        title: 'Tính năng AI tạm ngưng',
        message: 'Trợ lý AI đang tạm ngưng hoạt động, vui lòng quay lại sau.',
        retryable: false,
      }
    case AI_ERROR_CODES.forbidden:
      return {
        title: 'Không có quyền dùng AI',
        message: 'Tài khoản của bạn chưa được cấp quyền dùng Trợ lý AI.',
        retryable: false,
      }
    default:
      if (appError.kind === 'forbidden') {
        return {
          title: 'Không có quyền dùng AI',
          message: 'Tài khoản của bạn chưa được cấp quyền dùng Trợ lý AI.',
          retryable: false,
        }
      }
      return {
        title: 'Không gọi được AI',
        message: appError.message,
        retryable: appError.isRetryable || appError.kind === 'business',
      }
  }
}

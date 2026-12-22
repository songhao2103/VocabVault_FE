import type { ApiErrorKind } from '../types/api.types'

/** User-facing default messages. Never surface raw technical errors. */
export const DEFAULT_ERROR_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng.',
  timeout: 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.',
  cancelled: 'Yêu cầu đã bị huỷ.',
  unauthorized: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  forbidden: 'Bạn không có quyền thực hiện thao tác này.',
  not_found: 'Không tìm thấy dữ liệu yêu cầu.',
  conflict: 'Dữ liệu đã bị thay đổi hoặc bị trùng. Vui lòng tải lại và thử lại.',
  validation: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.',
  business: 'Không thể thực hiện thao tác.',
  server: 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau.',
  unknown: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
}

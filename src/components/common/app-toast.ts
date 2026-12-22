import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { toAppError } from '@/services/api/error-mapper'

interface ToastOptions {
  description?: ReactNode
  duration?: number
  action?: { label: string; onClick: () => void }
  id?: string | number
}

/**
 * The only toast API features should use (library-agnostic).
 * @example
 * appToast.success('Đã lưu')
 * appToast.error(error)            // any thrown value → safe message
 * appToast.promise(save(), { loading: 'Đang lưu...', success: 'Đã lưu' })
 */
export const appToast = {
  success: (message: ReactNode, options?: ToastOptions) => toast.success(message, options),
  info: (message: ReactNode, options?: ToastOptions) => toast.info(message, options),
  warning: (message: ReactNode, options?: ToastOptions) => toast.warning(message, options),
  /** Accepts a message or any error (AppError, Axios error, Error). */
  error: (messageOrError: unknown, options?: ToastOptions) => {
    if (typeof messageOrError === 'string') return toast.error(messageOrError, options)
    const error = toAppError(messageOrError)
    return toast.error(error.message, {
      ...options,
      description:
        options?.description ?? (error.traceId ? `Mã tra cứu: ${error.traceId}` : undefined),
    })
  },
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode
      success: ReactNode | ((data: T) => ReactNode)
      error?: ReactNode
    },
  ) =>
    toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: (error: unknown) => messages.error ?? toAppError(error).message,
    }),
  dismiss: (id?: string | number) => toast.dismiss(id),
}

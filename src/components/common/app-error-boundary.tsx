import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AppErrorState } from './app-error-state'

export interface AppErrorBoundaryProps {
  children: ReactNode
  /** Custom fallback; receives a reset function. */
  fallback?: (props: { error: unknown; reset: () => void }) => ReactNode
  onError?: (error: unknown, info: ErrorInfo) => void
  /** Changing any of these resets the boundary (e.g. the route path). */
  resetKeys?: readonly unknown[]
}

interface State {
  error: unknown
  hasError: boolean
}

/**
 * Catches render errors. Shows a friendly message, never a stack trace.
 * Hook `onError` up to your logging service (Sentry, App Insights...).
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, State> {
  override state: State = { error: null, hasError: false }

  static getDerivedStateFromError(error: unknown): State {
    return { error, hasError: true }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError?.(error, info)
    if (import.meta.env.DEV) console.error('[ErrorBoundary]', error, info.componentStack)
  }

  override componentDidUpdate(previous: AppErrorBoundaryProps) {
    if (!this.state.hasError) return
    const prevKeys = previous.resetKeys ?? []
    const nextKeys = this.props.resetKeys ?? []
    if (
      prevKeys.length !== nextKeys.length ||
      prevKeys.some((key, i) => !Object.is(key, nextKeys[i]))
    ) {
      this.reset()
    }
  }

  reset = () => this.setState({ error: null, hasError: false })

  override render() {
    if (!this.state.hasError) return this.props.children
    if (this.props.fallback)
      return this.props.fallback({ error: this.state.error, reset: this.reset })
    return (
      <AppErrorState
        title="Đã xảy ra lỗi khi hiển thị trang"
        description="Vui lòng thử lại. Nếu lỗi tiếp diễn, hãy liên hệ bộ phận hỗ trợ."
        onRetry={this.reset}
      />
    )
  }
}

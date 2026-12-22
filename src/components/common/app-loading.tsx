import { Loader2 } from 'lucide-react'
import { useUiStore } from '@/stores/ui.store'
import { cn } from '@/lib/utils'

export interface AppLoadingProps {
  text?: string
  /** `inline` sits in the flow, `page` centers in the available area. */
  variant?: 'inline' | 'page'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE = { sm: 'size-4', md: 'size-6', lg: 'size-8' } as const

export function AppLoading({ text, variant = 'inline', size = 'md', className }: AppLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center gap-2 text-sm text-muted-foreground',
        variant === 'page' && 'min-h-[40vh] w-full flex-col justify-center',
        className,
      )}
    >
      <Loader2 className={cn('animate-spin text-primary', SIZE[size])} aria-hidden />
      <span className={cn(!text && 'sr-only')}>{text ?? 'Đang tải...'}</span>
    </div>
  )
}

/** Full-screen blocking overlay, driven by `useUiStore` / `withLoadingOverlay()`. */
export function LoadingOverlay() {
  const visible = useUiStore((s) => s.loadingOverlayCount > 0)
  const message = useUiStore((s) => s.loadingOverlayMessage)
  if (!visible) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-sm">
      <AppLoading variant="inline" size="lg" text={message ?? 'Đang xử lý...'} />
    </div>
  )
}

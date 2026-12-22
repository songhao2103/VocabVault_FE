import { Toaster } from '@/components/ui/sonner'
import { useTheme } from '@/hooks/use-theme'

/** Mount once at the app root. */
export function AppToaster() {
  const { resolvedTheme } = useTheme()
  return <Toaster theme={resolvedTheme} position="top-right" richColors closeButton />
}

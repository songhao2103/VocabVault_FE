import { useEffect } from 'react'
import { useTheme } from '@/hooks/use-theme'

/** Applies the resolved theme to <html> (class + color-scheme). */
export function ThemeSync() {
  const { resolvedTheme } = useTheme()
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])
  return null
}

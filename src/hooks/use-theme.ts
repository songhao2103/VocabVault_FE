import { useAppConfigStore, type ResolvedTheme } from '@/stores/app-config.store'
import { useMediaQuery } from './use-media-query'

/** Theme preference + the theme actually applied (system resolved). */
export function useTheme() {
  const theme = useAppConfigStore((s) => s.theme)
  const setTheme = useAppConfigStore((s) => s.setTheme)
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const resolvedTheme: ResolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme
  return { theme, setTheme, resolvedTheme }
}

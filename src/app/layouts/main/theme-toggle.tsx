import { Monitor, Moon, Sun } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { AppDropdown } from '@/components/common/app-dropdown'
import { useTheme } from '@/hooks/use-theme'
import type { ThemeMode } from '@/stores/app-config.store'

const OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Sáng', icon: Sun },
  { value: 'dark', label: 'Tối', icon: Moon },
  { value: 'system', label: 'Theo hệ thống', icon: Monitor },
]

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  return (
    <AppDropdown
      trigger={
        <AppButton variant="ghost" size="icon" aria-label="Đổi giao diện">
          {resolvedTheme === 'dark' ? <Moon /> : <Sun />}
        </AppButton>
      }
      items={OPTIONS.map((option) => ({
        type: 'checkbox' as const,
        key: option.value,
        label: (
          <span className="flex items-center gap-2">
            <option.icon className="size-4" />
            {option.label}
          </span>
        ),
        checked: theme === option.value,
        onCheckedChange: () => setTheme(option.value),
      }))}
    />
  )
}

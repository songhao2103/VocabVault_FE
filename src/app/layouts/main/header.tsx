import { Menu } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { NotificationCenter } from '@/features/notifications'
import { useUiStore } from '@/stores/ui.store'
import { Breadcrumbs } from './breadcrumbs'
import { ThemeToggle } from './theme-toggle'
import { UserMenu } from './user-menu'

export function Header() {
  const setMobileOpen = useUiStore((s) => s.setMobileSidebarOpen)
  return (
    <header className="sticky top-0 z-30 flex h-header items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 lg:px-6">
      <AppButton
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Mở menu"
        onClick={() => setMobileOpen(true)}
      >
        <Menu />
      </AppButton>
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1">
        <NotificationCenter />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

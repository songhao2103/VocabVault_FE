import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { AppButton } from '@/components/common/app-button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useIsDesktop } from '@/hooks/use-media-query'
import { env } from '@/lib/env'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui.store'
import { useUserStore } from '@/stores/user.store'
import { navigation } from '@/app/config/navigation'
import { filterNavSections } from './nav-utils'
import { SidebarNav } from './sidebar-nav'

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
        {env.appName.charAt(0)}
      </span>
      {!collapsed && <span className="truncate">{env.appName}</span>}
    </Link>
  )
}

/** Responsive sidebar: fixed + collapsible on desktop, off-canvas sheet on mobile. */
export function Sidebar() {
  const isDesktop = useIsDesktop()
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const mobileOpen = useUiStore((s) => s.mobileSidebarOpen)
  const setMobileOpen = useUiStore((s) => s.setMobileSidebarOpen)
  const permissions = useUserStore((s) => s.permissions)
  const sections = useMemo(() => filterNavSections(navigation, permissions), [permissions])

  if (!isDesktop) {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Điều hướng ứng dụng</SheetDescription>
          <div className="flex h-header items-center border-b px-4">
            <Brand collapsed={false} />
          </div>
          <ScrollArea className="h-[calc(100svh-var(--layout-header-height))]">
            <div className="p-3">
              <SidebarNav
                sections={sections}
                collapsed={false}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside
      className={cn(
        'sticky top-0 flex h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200',
        collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
      )}
    >
      <div
        className={cn(
          'flex h-header items-center border-b px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <Brand collapsed={collapsed} />
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className={cn('p-3', collapsed && 'px-2')}>
          <SidebarNav sections={sections} collapsed={collapsed} />
        </div>
      </ScrollArea>
      <div className={cn('border-t p-2', collapsed ? 'flex justify-center' : 'flex justify-end')}>
        <AppButton
          variant="ghost"
          size="icon-sm"
          onClick={toggleSidebar}
          aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </AppButton>
      </div>
    </aside>
  )
}

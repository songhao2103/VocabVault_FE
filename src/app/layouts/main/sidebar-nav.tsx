import { ChevronRight } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'
import { AppTooltip } from '@/components/common/app-tooltip'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/ui.store'
import type { NavItem, NavSection } from '@/types/navigation'
import { isNavItemActive } from './nav-utils'

const itemClass = (active: boolean, collapsed: boolean) =>
  cn(
    'flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors outline-none',
    'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring',
    active && 'bg-sidebar-accent text-sidebar-accent-foreground',
    collapsed && 'justify-center px-0',
  )

function NavBadge({ value }: { value: NavItem['badge'] }) {
  if (value === undefined) return null
  return (
    <span className="ml-auto rounded-full bg-primary/10 px-2 text-xs text-primary">{value}</span>
  )
}

function NavLeaf({
  item,
  collapsed,
  depth,
  onNavigate,
}: {
  item: NavItem
  collapsed: boolean
  depth: number
  onNavigate?: () => void
}) {
  const Icon = item.icon
  return (
    <AppTooltip content={item.label} side="right" disabled={!collapsed}>
      <NavLink
        to={item.path ?? '#'}
        end={item.end ?? item.path === '/'}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(itemClass(isActive, collapsed), depth > 0 && !collapsed && 'pl-10')
        }
      >
        {Icon && <Icon className="size-4 shrink-0" />}
        {!collapsed && <span className="truncate">{item.label}</span>}
        {!collapsed && <NavBadge value={item.badge} />}
      </NavLink>
    </AppTooltip>
  )
}

function NavGroup({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem
  collapsed: boolean
  onNavigate?: () => void
}) {
  const { pathname } = useLocation()
  const expandedGroups = useUiStore((s) => s.expandedNavGroups)
  const toggleNavGroup = useUiStore((s) => s.toggleNavGroup)
  const setSidebarCollapsed = useUiStore((s) => s.setSidebarCollapsed)
  const setNavGroupExpanded = useUiStore((s) => s.setNavGroupExpanded)
  const active = isNavItemActive(item, pathname)
  // A group containing the active page is always open.
  const open = active || expandedGroups.includes(item.id)
  const Icon = item.icon

  if (collapsed) {
    return (
      <AppTooltip content={item.label} side="right">
        <button
          type="button"
          className={itemClass(active, true)}
          aria-label={item.label}
          onClick={() => {
            setSidebarCollapsed(false)
            setNavGroupExpanded(item.id, true)
          }}
        >
          {Icon && <Icon className="size-4" />}
        </button>
      </AppTooltip>
    )
  }

  return (
    <Collapsible open={open} onOpenChange={() => !active && toggleNavGroup(item.id)}>
      <CollapsibleTrigger className={itemClass(false, false)}>
        {Icon && <Icon className="size-4 shrink-0" />}
        <span className="truncate">{item.label}</span>
        <ChevronRight className={cn('ml-auto size-4 transition-transform', open && 'rotate-90')} />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1 grid gap-1">
        {item.children?.map((child) =>
          child.children?.length ? (
            <NavGroup key={child.id} item={child} collapsed={false} onNavigate={onNavigate} />
          ) : (
            <NavLeaf
              key={child.id}
              item={child}
              collapsed={false}
              depth={1}
              onNavigate={onNavigate}
            />
          ),
        )}
      </CollapsibleContent>
    </Collapsible>
  )
}

export interface SidebarNavProps {
  sections: readonly NavSection[]
  collapsed: boolean
  /** Close the mobile drawer after navigating. */
  onNavigate?: () => void
}

export function SidebarNav({ sections, collapsed, onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Điều hướng chính" className="grid gap-4">
      {sections.map((section) => (
        <div key={section.id} className="grid gap-1">
          {section.title && !collapsed && (
            <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-sidebar-foreground/50 uppercase">
              {section.title}
            </p>
          )}
          {section.items.map((item) =>
            item.children?.length ? (
              <NavGroup key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ) : (
              <NavLeaf
                key={item.id}
                item={item}
                collapsed={collapsed}
                depth={0}
                onNavigate={onNavigate}
              />
            ),
          )}
        </div>
      ))}
    </nav>
  )
}

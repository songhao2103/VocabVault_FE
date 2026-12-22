import { matchPath } from 'react-router'
import type { NavItem, NavSection } from '@/types/navigation'
import { checkRequirement } from '@/utils/permission'

/**
 * Removes items the user cannot access, and groups left without children.
 * Pure function: easy to unit test.
 */
export function filterNavItems(items: readonly NavItem[], granted: ReadonlySet<string>): NavItem[] {
  return items.flatMap((item) => {
    if (!checkRequirement(granted, item.permission)) return []
    if (item.children) {
      const children = filterNavItems(item.children, granted)
      if (children.length === 0 && !item.path) return []
      return [{ ...item, children }]
    }
    return [item]
  })
}

export function filterNavSections(
  sections: readonly NavSection[],
  granted: ReadonlySet<string>,
): NavSection[] {
  return sections
    .map((section) => ({ ...section, items: filterNavItems(section.items, granted) }))
    .filter((section) => section.items.length > 0)
}

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.path && matchPath({ path: item.path, end: item.end ?? item.path === '/' }, pathname))
    return true
  return item.children?.some((child) => isNavItemActive(child, pathname)) ?? false
}

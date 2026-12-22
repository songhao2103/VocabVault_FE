import type { ComponentType } from 'react'
import type { PermissionRequirement } from './permission'

/** A sidebar entry. Features declare their own items; the app composes them. */
export interface NavItem {
  id: string
  label: string
  icon?: ComponentType<{ className?: string }>
  /** Leaf items have a path; group items have children. */
  path?: string
  /** Match the path exactly (no prefix match) when computing the active state. */
  end?: boolean
  permission?: PermissionRequirement
  badge?: string | number
  children?: NavItem[]
}

export interface NavSection {
  id: string
  title?: string
  items: NavItem[]
}

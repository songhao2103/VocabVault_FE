import { describe, expect, it } from 'vitest'
import { navigation } from '@/app/config/navigation'
import type { NavItem } from '@/types/navigation'
import type { Permission } from '@/types/permission'

/** Codes not registered by any feature: widened for the test. */
const code = (value: string) => value as Permission
import { filterNavItems, filterNavSections, isNavItemActive } from './nav-utils'

const items: NavItem[] = [
  { id: 'home', label: 'Home', path: '/', end: true },
  { id: 'users', label: 'Users', path: '/users', permission: 'users.view' },
  {
    id: 'admin',
    label: 'Admin',
    children: [
      { id: 'roles', label: 'Roles', path: '/admin/roles', permission: code('roles.view') },
      { id: 'audit', label: 'Audit', path: '/admin/audit', permission: code('audit.view') },
    ],
  },
]

describe('navigation utils', () => {
  it('filters by permission and drops empty groups', () => {
    expect(filterNavItems(items, new Set()).map((i) => i.id)).toEqual(['home'])
    const filtered = filterNavItems(items, new Set(['users.view', 'audit.view']))
    expect(filtered.map((i) => i.id)).toEqual(['home', 'users', 'admin'])
    expect(filtered[2]?.children?.map((i) => i.id)).toEqual(['audit'])
  })

  it('computes active state including nested children', () => {
    expect(isNavItemActive(items[0] as NavItem, '/users')).toBe(false)
    expect(isNavItemActive(items[1] as NavItem, '/users/42')).toBe(true)
    expect(isNavItemActive(items[2] as NavItem, '/admin/roles')).toBe(true)
  })

  it('shows only the app menus the user has permission for', () => {
    const visible = (codes: string[]) =>
      filterNavSections(navigation, new Set(codes)).flatMap((s) => s.items.map((i) => i.id))
    expect(visible([])).toEqual(['dashboard'])
    expect(visible(['Vocabulary.View', 'Exercise.Use'])).toEqual([
      'dashboard',
      'words',
      'exercises',
    ])
    expect(visible(['User.View'])).toEqual(['dashboard', 'users'])
    expect(visible(['Role.View'])).toEqual(['dashboard', 'roles'])
  })
})

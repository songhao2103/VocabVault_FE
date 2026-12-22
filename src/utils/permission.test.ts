import { describe, expect, it } from 'vitest'
import type { PermissionRequirement } from '@/types/permission'
import {
  checkRequirement,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  resolvePermissions,
} from './permission'

/** Test codes are not registered in PermissionRegistry, so widen them explicitly. */
const req = (value: unknown) => value as PermissionRequirement

describe('permission utils', () => {
  it('merges direct and role permissions (RBAC)', () => {
    const granted = resolvePermissions({
      permissions: ['reports.view'],
      roles: [{ permissions: ['users.view', 'users.create'] }, { permissions: ['users.view'] }],
    })
    expect([...granted].sort()).toEqual(['reports.view', 'users.create', 'users.view'])
  })

  it('supports exact, global wildcard and namespace wildcard', () => {
    expect(hasPermission(new Set(['users.view']), 'users.view')).toBe(true)
    expect(hasPermission(new Set(['users.view']), 'users.delete')).toBe(false)
    expect(hasPermission(new Set(['*']), 'anything.at.all')).toBe(true)
    expect(hasPermission(new Set(['users.*']), 'users.delete')).toBe(true)
    expect(hasPermission(new Set(['sales.*']), 'sales.orders.approve')).toBe(true)
    expect(hasPermission(new Set(['users.*']), 'roles.view')).toBe(false)
  })

  it('evaluates any/all requirements', () => {
    const granted = new Set(['a', 'b'])
    expect(hasAnyPermission(granted, ['x', 'b'])).toBe(true)
    expect(hasAllPermissions(granted, ['a', 'x'])).toBe(false)
    expect(checkRequirement(granted, undefined)).toBe(true)
    expect(checkRequirement(granted, req('a'))).toBe(true)
    expect(checkRequirement(granted, req({ anyOf: ['x', 'a'] }))).toBe(true)
    expect(checkRequirement(granted, req({ allOf: ['a', 'b'] }))).toBe(true)
    expect(checkRequirement(granted, req({ allOf: ['a', 'c'] }))).toBe(false)
  })
})

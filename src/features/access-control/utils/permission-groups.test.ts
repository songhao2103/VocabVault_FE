import { describe, expect, it } from 'vitest'
import type { PermissionDto } from '../types'
import { groupPermissionsByResource, matchesPermission } from './permission-groups'

const perm = (resource: string, action: string, name = `${resource} ${action}`): PermissionDto => ({
  id: `${resource}.${action}`,
  code: `${resource}.${action}`,
  name,
  resource,
  action,
  description: null,
})

describe('groupPermissionsByResource', () => {
  it('groups by resource, sorting groups and actions', () => {
    const groups = groupPermissionsByResource([
      perm('vocab', 'update'),
      perm('users', 'view'),
      perm('vocab', 'create'),
      perm('users', 'delete'),
    ])
    expect(groups.map((g) => g.resource)).toEqual(['users', 'vocab'])
    expect(groups[1]?.permissions.map((p) => p.action)).toEqual(['create', 'update'])
  })

  it('returns no group for an empty list', () => {
    expect(groupPermissionsByResource([])).toEqual([])
  })
})

describe('matchesPermission', () => {
  it('matches code, name or resource ignoring case and accents', () => {
    const permission = perm('users', 'view', 'Xem người dùng')
    expect(matchesPermission(permission, 'USERS.VIEW')).toBe(true)
    expect(matchesPermission(permission, 'nguoi dung')).toBe(true)
    expect(matchesPermission(permission, 'vocab')).toBe(false)
    expect(matchesPermission(permission, '')).toBe(true)
  })
})

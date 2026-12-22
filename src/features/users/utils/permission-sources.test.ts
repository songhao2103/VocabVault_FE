import { describe, expect, it } from 'vitest'
import type { PermissionDto, RoleDto } from '@/features/access-control'
import { describeRoleSource, getRolePermissionSources } from './permission-sources'

const perm = (id: string): PermissionDto => ({
  id,
  code: `x.${id}`,
  name: id,
  resource: 'x',
  action: id,
  description: null,
})

const roles = [
  {
    id: 'r1',
    code: 'admin',
    name: 'Admin',
    description: null,
    permissions: [perm('a'), perm('b')],
  },
  { id: 'r2', code: 'editor', name: 'Editor', description: null, permissions: [perm('b')] },
  { id: 'r3', code: 'other', name: 'Other', description: null, permissions: [perm('z')] },
] as const satisfies RoleDto[]
const [admin, editor] = roles

const userRole = (role: RoleDto) => ({
  roleId: role.id,
  code: role.code,
  name: role.name,
  description: null,
})

describe('getRolePermissionSources', () => {
  it('attributes permissions to every role of the user that grants them', () => {
    const sources = getRolePermissionSources({
      userRoles: [userRole(admin), userRole(editor)],
      allRoles: roles,
      directPermissions: [],
    })
    expect(sources.get('a')).toEqual(['Admin'])
    expect(sources.get('b')).toEqual(['Admin', 'Editor'])
    expect(sources.has('z')).toBe(false)
  })

  it('falls back to effective minus direct when roles cannot be read', () => {
    const sources = getRolePermissionSources({
      userRoles: [userRole(admin)],
      allRoles: undefined,
      directPermissions: [perm('d')],
      effectivePermissions: [perm('a'), perm('d')],
    })
    expect(sources.get('a')).toEqual([])
    expect(sources.has('d')).toBe(false)
  })

  it('keeps a direct permission that a role also grants', () => {
    const sources = getRolePermissionSources({
      userRoles: [userRole(admin)],
      allRoles: roles,
      directPermissions: [perm('a')],
      effectivePermissions: [perm('a'), perm('b')],
    })
    expect(sources.get('a')).toEqual(['Admin'])
  })
})

describe('describeRoleSource', () => {
  it('names the roles, or stays generic', () => {
    expect(describeRoleSource(['Admin', 'Editor'])).toBe('Vai trò: Admin, Editor')
    expect(describeRoleSource([])).toBe('Qua vai trò')
  })
})

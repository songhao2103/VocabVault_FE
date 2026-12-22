import type { PermissionDto, RoleDto } from '@/features/access-control'
import type { UserRoleDto } from '../types'

/** permissionId → names of the user's roles granting it (empty = role unknown). */
export type RolePermissionSources = ReadonlyMap<string, readonly string[]>

/**
 * Which of the user's permissions come from roles.
 * - Role names come from `RoleDto.permissions` of the user's roles.
 * - Anything effective but neither direct nor attributed is still inherited
 *   (e.g. when the role list cannot be read): kept with an unknown source.
 */
export function getRolePermissionSources({
  userRoles,
  allRoles,
  directPermissions,
  effectivePermissions,
}: {
  userRoles: readonly UserRoleDto[]
  allRoles?: readonly RoleDto[]
  directPermissions: readonly PermissionDto[]
  effectivePermissions?: readonly PermissionDto[]
}): RolePermissionSources {
  const sources = new Map<string, string[]>()
  const rolesById = new Map(allRoles?.map((role) => [role.id, role]))

  userRoles.forEach((userRole) => {
    rolesById.get(userRole.roleId)?.permissions.forEach((permission) => {
      const names = sources.get(permission.id)
      if (names) names.push(userRole.name)
      else sources.set(permission.id, [userRole.name])
    })
  })

  const directIds = new Set(directPermissions.map((permission) => permission.id))
  effectivePermissions?.forEach((permission) => {
    if (!directIds.has(permission.id) && !sources.has(permission.id)) {
      sources.set(permission.id, [])
    }
  })
  return sources
}

export function describeRoleSource(roleNames: readonly string[]): string {
  return roleNames.length > 0 ? `Vai trò: ${roleNames.join(', ')}` : 'Qua vai trò'
}

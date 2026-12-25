/** DTOs of the Permissions / Roles API (see docs/api/role-per-api.md). */

export interface PermissionDto {
  id: string
  code: string
  name: string
  resource: string
  action: string
  description: string | null
}

export interface RoleDto {
  id: string
  code: string
  name: string
  description: string | null
  permissions: PermissionDto[]
}

/** Permissions of one resource, as shown in grouped lists. */
export interface PermissionGroup<T extends PermissionDto = PermissionDto> {
  resource: string
  permissions: T[]
}

import {
  WILDCARD_PERMISSION,
  type Permission,
  type PermissionRequirement,
  type Role,
} from '@/types/permission'

/**
 * RBAC: effective permissions = direct permissions ∪ permissions of every role.
 */
export function resolvePermissions(input: {
  roles?: readonly Pick<Role, 'permissions'>[]
  permissions?: readonly string[]
}): Set<string> {
  const result = new Set<string>(input.permissions ?? [])
  input.roles?.forEach((role) => role.permissions.forEach((code) => result.add(code)))
  return result
}

/**
 * Checks one code. Supports a global wildcard (`*`) and namespace wildcards:
 * granting `users.*` satisfies `users.create`.
 */
export function hasPermission(
  granted: ReadonlySet<string>,
  required: Permission | string,
): boolean {
  if (granted.has(WILDCARD_PERMISSION) || granted.has(required)) return true
  const segments = required.split('.')
  for (let i = segments.length - 1; i > 0; i -= 1) {
    if (granted.has(`${segments.slice(0, i).join('.')}.*`)) return true
  }
  return false
}

export function hasAnyPermission(granted: ReadonlySet<string>, required: readonly string[]) {
  return required.length === 0 || required.some((code) => hasPermission(granted, code))
}

export function hasAllPermissions(granted: ReadonlySet<string>, required: readonly string[]) {
  return required.every((code) => hasPermission(granted, code))
}

/** Evaluates a guard requirement. `undefined` means "no requirement". */
export function checkRequirement(
  granted: ReadonlySet<string>,
  requirement: PermissionRequirement | undefined,
): boolean {
  if (requirement === undefined) return true
  if (typeof requirement === 'string') return hasPermission(granted, requirement)
  if ('anyOf' in requirement) return hasAnyPermission(granted, requirement.anyOf)
  return hasAllPermissions(granted, requirement.allOf)
}

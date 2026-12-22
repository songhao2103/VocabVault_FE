import { matchesSearch } from '@/utils/string'
import type { PermissionDto, PermissionGroup } from '../types'

const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' })

/** Groups permissions by `resource` (groups and items sorted for a stable display). */
export function groupPermissionsByResource<T extends PermissionDto>(
  permissions: readonly T[],
): PermissionGroup<T>[] {
  const map = new Map<string, T[]>()
  permissions.forEach((permission) => {
    const list = map.get(permission.resource)
    if (list) list.push(permission)
    else map.set(permission.resource, [permission])
  })
  return [...map.entries()]
    .sort(([a], [b]) => collator.compare(a, b))
    .map(([resource, items]) => ({
      resource,
      permissions: [...items].sort(
        (a, b) => collator.compare(a.action, b.action) || collator.compare(a.code, b.code),
      ),
    }))
}

/** Case/accent-insensitive match on code, name, resource, action and description. */
export function matchesPermission(permission: PermissionDto, search: string): boolean {
  return [
    permission.code,
    permission.name,
    permission.resource,
    permission.action,
    permission.description,
  ].some((value) => value !== null && matchesSearch(value, search))
}

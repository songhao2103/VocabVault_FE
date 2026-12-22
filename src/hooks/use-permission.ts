import { useCallback } from 'react'
import { useUserStore } from '@/stores/user.store'
import type { Permission, PermissionRequirement } from '@/types/permission'
import {
  checkRequirement,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from '@/utils/permission'

/**
 * Permission checks for UX only (hide/disable UI). The backend must still
 * authorize every request.
 */
export function usePermission() {
  const permissions = useUserStore((s) => s.permissions)
  const roleNames = useUserStore((s) => s.roleNames)

  return {
    permissions,
    can: useCallback((code: Permission) => hasPermission(permissions, code), [permissions]),
    canAny: useCallback(
      (codes: readonly Permission[]) => hasAnyPermission(permissions, codes),
      [permissions],
    ),
    canAll: useCallback(
      (codes: readonly Permission[]) => hasAllPermissions(permissions, codes),
      [permissions],
    ),
    check: useCallback(
      (requirement: PermissionRequirement | undefined) =>
        checkRequirement(permissions, requirement),
      [permissions],
    ),
    hasRole: useCallback((role: string) => roleNames.includes(role), [roleNames]),
  }
}

/** Convenience hook for a single requirement. */
export function useCan(requirement: PermissionRequirement | undefined): boolean {
  const permissions = useUserStore((s) => s.permissions)
  return checkRequirement(permissions, requirement)
}

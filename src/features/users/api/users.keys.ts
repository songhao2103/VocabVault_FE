import { createQueryKeys } from '@/lib/query'

const base = createQueryKeys('users')

export const userKeys = {
  ...base,
  /** Everything about users' access (invalidated when roles/permissions change). */
  access: () => ['users', 'access'] as const,
  userAccess: (userId: string) => ['users', 'access', userId] as const,
  roles: (userId: string) => ['users', 'access', userId, 'roles'] as const,
  permissions: (userId: string) => ['users', 'access', userId, 'permissions'] as const,
  effectivePermissions: (userId: string) => ['users', 'access', userId, 'effective'] as const,
}

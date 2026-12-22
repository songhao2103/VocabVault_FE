export const USER_ENDPOINTS = {
  base: '/users',
  roles: '/users/:userId/roles',
  role: '/users/:userId/roles/:roleId',
  permissions: '/users/:userId/permissions',
  permission: '/users/:userId/permissions/:permissionId',
  effectivePermissions: '/users/:userId/effective-permissions',
} as const

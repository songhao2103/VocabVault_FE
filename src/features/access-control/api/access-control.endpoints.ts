export const PERMISSION_ENDPOINTS = {
  base: '/permissions',
  byResource: '/permissions/resource/:resource',
} as const

export const ROLE_ENDPOINTS = {
  base: '/roles',
  detail: '/roles/:id',
  permissions: '/roles/:id/permissions',
  permission: '/roles/:roleId/permissions/:permissionId',
} as const

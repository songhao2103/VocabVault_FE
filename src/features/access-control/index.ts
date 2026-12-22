// Public API of the access-control feature (roles & permissions).
export { permissionsApi, rolesApi } from './api/access-control.api'
export { accessControlQueries, permissionKeys, roleKeys } from './api/access-control.queries'
export {
  AddPermissionsDialog,
  type AddPermissionsDialogProps,
} from './components/add-permissions-dialog'
export {
  PermissionGroupList,
  type PermissionGroupListProps,
} from './components/permission-group-list'
export { usePermissions, useRole, useRoles } from './hooks/use-access-control'
export { accessControlNavItems } from './navigation'
export { accessControlRoutes } from './routes'
export type { PermissionDto, PermissionGroup, RoleDto } from './types'
export { groupPermissionsByResource, matchesPermission } from './utils/permission-groups'
export { reportBatch, runBatch, type BatchResult } from './utils/run-batch'

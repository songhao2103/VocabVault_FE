import { apiClient } from '@/services'
import { buildUrl } from '@/utils/url'
import type { PermissionDto, RoleDto } from '../types'
import { PERMISSION_ENDPOINTS, ROLE_ENDPOINTS } from './access-control.endpoints'

export const permissionsApi = {
  list: (signal?: AbortSignal) =>
    apiClient.get<PermissionDto[]>(PERMISSION_ENDPOINTS.base, { signal }),

  listByResource: (resource: string, signal?: AbortSignal) =>
    apiClient.get<PermissionDto[]>(buildUrl(PERMISSION_ENDPOINTS.byResource, { resource }), {
      signal,
    }),
}

export const rolesApi = {
  list: (signal?: AbortSignal) => apiClient.get<RoleDto[]>(ROLE_ENDPOINTS.base, { signal }),

  getById: (id: string, signal?: AbortSignal) =>
    apiClient.get<RoleDto>(buildUrl(ROLE_ENDPOINTS.detail, { id }), { signal }),

  getPermissions: (id: string, signal?: AbortSignal) =>
    apiClient.get<PermissionDto[]>(buildUrl(ROLE_ENDPOINTS.permissions, { id }), { signal }),

  assignPermission: (roleId: string, permissionId: string) =>
    apiClient.post<boolean>(buildUrl(ROLE_ENDPOINTS.permission, { roleId, permissionId })),

  removePermission: (roleId: string, permissionId: string) =>
    apiClient.delete<boolean>(buildUrl(ROLE_ENDPOINTS.permission, { roleId, permissionId })),
}

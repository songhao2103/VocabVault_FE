import type { PermissionDto } from '@/features/access-control'
import { readValueObject } from '@/features/auth'
import { apiClient } from '@/services'
import { buildUrl } from '@/utils/url'
import type { User, UserDto, UserRoleDto } from '../types'
import { USER_ENDPOINTS } from './users.endpoints'

export function toUser(dto: UserDto): User {
  const email = readValueObject(dto.email) ?? ''
  return {
    id: dto.id,
    email,
    phoneNumber: readValueObject(dto.phoneNumber) ?? null,
    userName: dto.userName,
    avatar: dto.avatar,
    isLocked: dto.isLocked,
    displayName: dto.userName || email,
  }
}

export const usersApi = {
  list: async (signal?: AbortSignal) =>
    (await apiClient.get<UserDto[]>(USER_ENDPOINTS.base, { signal })).map(toUser),
}

/** User access API: roles, direct permissions and effective permissions of a user. */
export const userAccessApi = {
  getRoles: (userId: string, signal?: AbortSignal) =>
    apiClient.get<UserRoleDto[]>(buildUrl(USER_ENDPOINTS.roles, { userId }), { signal }),

  getPermissions: (userId: string, signal?: AbortSignal) =>
    apiClient.get<PermissionDto[]>(buildUrl(USER_ENDPOINTS.permissions, { userId }), { signal }),

  getEffectivePermissions: (userId: string, signal?: AbortSignal) =>
    apiClient.get<PermissionDto[]>(buildUrl(USER_ENDPOINTS.effectivePermissions, { userId }), {
      signal,
    }),

  assignRole: (userId: string, roleId: string) =>
    apiClient.post<boolean>(buildUrl(USER_ENDPOINTS.role, { userId, roleId })),

  removeRole: (userId: string, roleId: string) =>
    apiClient.delete<boolean>(buildUrl(USER_ENDPOINTS.role, { userId, roleId })),

  assignPermission: (userId: string, permissionId: string) =>
    apiClient.post<boolean>(buildUrl(USER_ENDPOINTS.permission, { userId, permissionId })),

  removePermission: (userId: string, permissionId: string) =>
    apiClient.delete<boolean>(buildUrl(USER_ENDPOINTS.permission, { userId, permissionId })),
}

import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reportBatch, runBatch } from '@/features/access-control'
import { userAccessApi, usersApi } from '../api/users.api'
import { userKeys } from '../api/users.keys'

// ---------------------------------------------------------------- queries

export const userQueries = {
  list: () =>
    queryOptions({
      queryKey: userKeys.lists(),
      queryFn: ({ signal }) => usersApi.list(signal),
    }),
}

/** All users (the API has no paging: tables filter/page on the client). */
export const useUsers = () => useQuery(userQueries.list())

/** There is no `GET /users/{id}`: the user is read from the list. */
export function useUser(id: string) {
  return useQuery({
    ...userQueries.list(),
    select: (users) => users.find((user) => user.id === id) ?? null,
  })
}

export const useUserRoles = (userId: string) =>
  useQuery({
    queryKey: userKeys.roles(userId),
    queryFn: ({ signal }) => userAccessApi.getRoles(userId, signal),
  })

export const useUserPermissions = (userId: string) =>
  useQuery({
    queryKey: userKeys.permissions(userId),
    queryFn: ({ signal }) => userAccessApi.getPermissions(userId, signal),
  })

export const useUserEffectivePermissions = (userId: string) =>
  useQuery({
    queryKey: userKeys.effectivePermissions(userId),
    queryFn: ({ signal }) => userAccessApi.getEffectivePermissions(userId, signal),
  })

// -------------------------------------------------------------- mutations
// Any role/permission change also changes the effective permissions, so the
// whole access subtree of the user is refreshed.

function useBatchAssign(
  userId: string,
  assign: (userId: string, id: string) => Promise<unknown>,
  successLabel: (count: number) => string,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const result = await runBatch(ids, (id) => assign(userId, id))
      if (result.succeeded.length > 0) {
        await queryClient.invalidateQueries({ queryKey: userKeys.userAccess(userId) })
      }
      reportBatch(result, successLabel)
      return result
    },
    meta: { silent: true },
  })
}

export const useAddUserRoles = (userId: string) =>
  useBatchAssign(userId, userAccessApi.assignRole, (count) => `Đã gán ${count} vai trò`)

export const useAddUserPermissions = (userId: string) =>
  useBatchAssign(userId, userAccessApi.assignPermission, (count) => `Đã cấp ${count} quyền`)

export function useRemoveUserRole(userId: string) {
  return useMutation({
    mutationFn: (roleId: string) => userAccessApi.removeRole(userId, roleId),
    meta: { successMessage: 'Đã gỡ vai trò', invalidates: [userKeys.userAccess(userId)] },
  })
}

export function useRemoveUserPermission(userId: string) {
  return useMutation({
    mutationFn: (permissionId: string) => userAccessApi.removePermission(userId, permissionId),
    meta: { successMessage: 'Đã gỡ quyền', invalidates: [userKeys.userAccess(userId)] },
  })
}

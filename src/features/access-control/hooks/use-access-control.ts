import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { rolesApi } from '../api/access-control.api'
import { accessControlQueries, roleKeys } from '../api/access-control.queries'
import { reportBatch, runBatch } from '../utils/run-batch'

/** Users' effective permissions depend on their roles' permissions. */
const USER_ACCESS_KEY = ['users', 'access'] as const

export const usePermissions = () => useQuery(accessControlQueries.permissions())

export const useRoles = () => useQuery(accessControlQueries.roles())

export const useRole = (id: string) => useQuery(accessControlQueries.role(id))

export function useAddRolePermissions(roleId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (permissionIds: string[]) => {
      const result = await runBatch(permissionIds, (permissionId) =>
        rolesApi.assignPermission(roleId, permissionId),
      )
      if (result.succeeded.length > 0) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: roleKeys.all }),
          queryClient.invalidateQueries({ queryKey: USER_ACCESS_KEY }),
        ])
      }
      reportBatch(result, (count) => `Đã thêm ${count} quyền vào vai trò`)
      return result
    },
    // Partial failures are already toasted by reportBatch.
    meta: { silent: true },
  })
}

export function useRemoveRolePermission(roleId: string) {
  return useMutation({
    mutationFn: (permissionId: string) => rolesApi.removePermission(roleId, permissionId),
    meta: {
      successMessage: 'Đã gỡ quyền khỏi vai trò',
      invalidates: [roleKeys.all, USER_ACCESS_KEY],
    },
  })
}

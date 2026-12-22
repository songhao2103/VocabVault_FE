import { queryOptions } from '@tanstack/react-query'
import { createQueryKeys } from '@/lib/query'
import { permissionsApi, rolesApi } from './access-control.api'

export const permissionKeys = createQueryKeys('permissions')
export const roleKeys = createQueryKeys('roles')

export const accessControlQueries = {
  permissions: () =>
    queryOptions({
      queryKey: permissionKeys.lists(),
      queryFn: ({ signal }) => permissionsApi.list(signal),
      staleTime: 5 * 60_000,
    }),

  roles: () =>
    queryOptions({
      queryKey: roleKeys.lists(),
      queryFn: ({ signal }) => rolesApi.list(signal),
    }),

  role: (id: string) =>
    queryOptions({
      queryKey: roleKeys.detail(id),
      queryFn: ({ signal }) => rolesApi.getById(id, signal),
    }),
}

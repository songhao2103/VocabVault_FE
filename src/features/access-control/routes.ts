import { defineRoutes, lazyPage } from '@/lib/router'
import { ROLE_PERMISSIONS } from './constants'

export const accessControlRoutes = defineRoutes([
  {
    path: '/roles',
    handle: { breadcrumb: 'Vai trò', permission: ROLE_PERMISSIONS.view },
    children: [
      {
        index: true,
        handle: { title: 'Vai trò' },
        lazy: lazyPage(() => import('./pages/roles-list-page'), 'RolesListPage'),
      },
      {
        path: ':id',
        handle: { title: 'Chi tiết vai trò', breadcrumb: 'Chi tiết' },
        lazy: lazyPage(() => import('./pages/role-detail-page'), 'RoleDetailPage'),
      },
    ],
  },
])

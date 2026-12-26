import { defineRoutes, lazyPage } from '@/lib/router'
import { USER_PERMISSIONS } from './constants'

/** Feature routes are registered by the app router (app/router/registry.ts). */
export const userRoutes = defineRoutes([
  {
    path: '/users',
    handle: { breadcrumb: 'Người dùng', permission: USER_PERMISSIONS.view },
    children: [
      {
        index: true,
        handle: { title: 'Người dùng' },
        lazy: lazyPage(() => import('./pages/users-list-page'), 'UsersListPage'),
      },
      {
        path: ':id',
        handle: {
          title: 'Chi tiết người dùng',
          breadcrumb: 'Chi tiết',
          permission: USER_PERMISSIONS.viewAccess,
        },
        lazy: lazyPage(() => import('./pages/user-detail-page'), 'UserDetailPage'),
      },
    ],
  },
])

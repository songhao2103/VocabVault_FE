import { defineRoutes, lazyPage } from '@/lib/router'

export const dashboardRoutes = defineRoutes([
  {
    index: true,
    handle: { title: 'Tổng quan', breadcrumb: 'Tổng quan' },
    lazy: lazyPage(() => import('./pages/dashboard-page'), 'DashboardPage'),
  },
])

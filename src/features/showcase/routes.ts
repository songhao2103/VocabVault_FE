import { defineRoutes, lazyPage } from '@/lib/router'

export const showcaseRoutes = defineRoutes([
  {
    path: '/showcase',
    handle: { breadcrumb: 'Thư viện UI' },
    children: [
      {
        path: 'components',
        handle: { title: 'System Components', breadcrumb: 'Components' },
        lazy: lazyPage(() => import('./pages/components-showcase-page'), 'ComponentsShowcasePage'),
      },
      {
        path: 'forms',
        handle: { title: 'Form System', breadcrumb: 'Forms' },
        lazy: lazyPage(() => import('./pages/form-showcase-page'), 'FormShowcasePage'),
      },
      {
        path: 'data-table',
        handle: { title: 'DataTable', breadcrumb: 'DataTable' },
        lazy: lazyPage(() => import('./pages/table-showcase-page'), 'TableShowcasePage'),
      },
    ],
  },
])

import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLoading } from '@/components/common/app-loading'
import { ROUTE_PATHS } from '@/constants/routes'
import type { AppRoute } from '@/lib/router'
import { AuthLayout, ErrorLayout, MainLayout } from '../layouts'
import { ForbiddenPage } from '../pages/forbidden-page'
import { NotFoundPage } from '../pages/not-found-page'
import { RouteErrorPage } from '../pages/route-error-page'
import { ServerErrorPage } from '../pages/server-error-page'
import { guestRoutes, protectedRoutes } from './registry'
import { RootLayout } from './root-layout'
import { GuestRoute, ProtectedRoute } from './route-guards'

/** Converts feature route definitions into React Router objects. */
export function toRouteObjects(routes: readonly AppRoute[]): RouteObject[] {
  return routes.map(({ children, index, ...route }) =>
    index
      ? { ...route, index: true }
      : { ...route, children: children ? toRouteObjects(children) : undefined },
  )
}

export const routeTree: RouteObject[] = [
  {
    Component: RootLayout,
    // Shown while the first (lazy) route chunk loads.
    HydrateFallback: () => <AppLoading variant="page" />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        Component: GuestRoute,
        children: [{ Component: AuthLayout, children: toRouteObjects(guestRoutes) }],
      },
      {
        Component: ProtectedRoute,
        children: [
          {
            path: ROUTE_PATHS.home,
            Component: MainLayout,
            // Errors thrown while rendering a page keep the shell visible.
            errorElement: <RouteErrorPage />,
            children: toRouteObjects(protectedRoutes),
          },
        ],
      },
      {
        Component: ErrorLayout,
        children: [
          {
            path: ROUTE_PATHS.forbidden,
            element: <ForbiddenPage />,
            handle: { title: 'Không có quyền' },
          },
          {
            path: ROUTE_PATHS.serverError,
            element: <ServerErrorPage />,
            handle: { title: 'Lỗi hệ thống' },
          },
          {
            path: ROUTE_PATHS.notFound,
            element: <NotFoundPage />,
            handle: { title: 'Không tìm thấy' },
          },
          { path: '*', element: <NotFoundPage />, handle: { title: 'Không tìm thấy' } },
        ],
      },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routeTree)

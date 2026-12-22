import { Navigate, Outlet, useLocation } from 'react-router'
import { AppLoading } from '@/components/common/app-loading'
import { ROUTE_PATHS } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'
import { useUserStore } from '@/stores/user.store'
import { checkRequirement } from '@/utils/permission'
import { getSafeRedirect } from '@/utils/url'
import { ForbiddenPage } from '../pages/forbidden-page'
import { useRouteMeta } from '@/lib/router'

/** Requires an authenticated session; otherwise redirects to login with `?redirect=`. */
export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) return <AppLoading variant="page" text="Đang khởi tạo phiên làm việc..." />
  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`${ROUTE_PATHS.login}?redirect=${redirect}`} replace />
  }
  return <Outlet />
}

/** For login/register: authenticated users are sent to where they came from. */
export function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()
  if (isInitializing) return <AppLoading variant="page" />
  if (isAuthenticated) {
    const redirect = new URLSearchParams(location.search).get('redirect')
    return <Navigate to={getSafeRedirect(redirect, ROUTE_PATHS.home)} replace />
  }
  return <Outlet />
}

/**
 * Checks `handle.permission` of EVERY matched route (parent permissions apply
 * to children). Renders the 403 page in place instead of redirecting, so the
 * URL stays meaningful.
 */
export function PermissionOutlet() {
  const { permissions: required } = useRouteMeta()
  const granted = useUserStore((s) => s.permissions)
  const allowed = required.every((requirement) => checkRequirement(granted, requirement))
  return allowed ? <Outlet /> : <ForbiddenPage embedded />
}

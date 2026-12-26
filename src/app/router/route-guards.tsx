import { Navigate, Outlet, useLocation } from 'react-router'
import { AppLoading } from '@/components/common/app-loading'
import { ROUTE_PATHS } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'
import { getSafeRedirect } from '@/utils/url'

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

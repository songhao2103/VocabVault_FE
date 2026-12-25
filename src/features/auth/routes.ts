import { defineRoutes, lazyPage } from '@/lib/router'

/** Public (guest-only) routes, rendered inside AuthLayout. */
export const authGuestRoutes = defineRoutes([
  {
    path: '/login',
    handle: { title: 'Đăng nhập' },
    lazy: lazyPage(() => import('./pages/login-page'), 'LoginPage'),
  },
  {
    path: '/register',
    handle: { title: 'Đăng ký' },
    lazy: lazyPage(() => import('./pages/register-page'), 'RegisterPage'),
  },
])

/** Authenticated routes owned by this feature. */
export const authProtectedRoutes = defineRoutes([
  {
    path: '/profile',
    handle: { title: 'Tài khoản của tôi', breadcrumb: 'Tài khoản' },
    lazy: lazyPage(() => import('./pages/profile-page'), 'ProfilePage'),
  },
])

import { accessControlRoutes } from '@/features/access-control'
import { authGuestRoutes, authProtectedRoutes } from '@/features/auth'
import { dashboardRoutes } from '@/features/dashboard'
import { exerciseRoutes } from '@/features/exercises'
import { showcaseRoutes } from '@/features/showcase'
import { userRoutes } from '@/features/users'
import { vocabularyRoutes } from '@/features/vocabulary'
import type { AppRoute } from '@/lib/router'

/**
 * ROUTE REGISTRY: the only place that knows every feature's routes.
 * To add a feature: export `xxxRoutes` from it and append here.
 */
export const guestRoutes: AppRoute[] = [...authGuestRoutes]

export const protectedRoutes: AppRoute[] = [
  ...dashboardRoutes,
  ...vocabularyRoutes,
  ...exerciseRoutes,
  ...userRoutes,
  ...accessControlRoutes,
  ...authProtectedRoutes,
  ...showcaseRoutes,
]

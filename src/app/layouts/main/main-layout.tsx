import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AppErrorBoundary } from '@/components/common/app-error-boundary'
import { AppLoading } from '@/components/common/app-loading'
import { PermissionProvider } from '@/app/providers/permission-provider'
import { Header } from './header'
import { NavigationProgress } from './navigation-progress'
import { Sidebar } from './sidebar'

/**
 * Shell for authenticated pages. Features never import the layout: they
 * render inside the Outlet and use `PageContainer` for page structure.
 */
export function MainLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-svh">
      <NavigationProgress />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main id="main-content" className="flex-1 p-4 lg:p-6">
          <AppErrorBoundary resetKeys={[pathname]}>
            <Suspense fallback={<AppLoading variant="page" />}>
              <PermissionProvider>
                <Outlet />
              </PermissionProvider>
            </Suspense>
          </AppErrorBoundary>
        </main>
      </div>
    </div>
  )
}

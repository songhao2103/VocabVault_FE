import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { AppErrorState } from '@/components/common/app-error-state'
import { AppLoading } from '@/components/common/app-loading'
import { ROUTE_PATHS } from '@/constants/routes'
import { refreshMyPermissions } from '@/features/auth'
import { useRouteMeta } from '@/lib/router'
import { useUserStore } from '@/stores/user.store'
import { checkRequirement } from '@/utils/permission'

/**
 * Wraps every private page. Checks `handle.permission` of EVERY matched route
 * (parent permissions apply to children) and redirects to /403 when one is
 * missing. Waits for the permissions to load first, and offers a retry when
 * loading them failed (unknown permissions are not "no permission").
 */
export function PermissionProvider({ children }: { children: ReactNode }) {
  const { permissions: required } = useRouteMeta()
  const granted = useUserStore((s) => s.permissions)
  const status = useUserStore((s) => s.permissionsStatus)

  if (required.every((requirement) => checkRequirement(granted, requirement))) return children
  if (status === 'idle' || status === 'loading') return <AppLoading variant="page" />
  if (status === 'error') {
    return (
      <AppErrorState
        title="Không thể kiểm tra quyền truy cập"
        onRetry={() => void refreshMyPermissions()}
      />
    )
  }
  return <Navigate to={ROUTE_PATHS.forbidden} replace />
}

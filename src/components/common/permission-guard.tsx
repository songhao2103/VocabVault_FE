import { ShieldX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useCan } from '@/hooks/use-permission'
import type { PermissionRequirement } from '@/types/permission'
import { AppEmptyState } from './app-empty-state'

export interface PermissionGuardProps {
  requirement: PermissionRequirement | undefined
  children: ReactNode
  /** Defaults to an inline "no access" state. Pass `null` to render nothing. */
  fallback?: ReactNode
}

/** Section/page-level guard. For routes use the route's `handle.permission`. */
export function PermissionGuard({ requirement, children, fallback }: PermissionGuardProps) {
  const allowed = useCan(requirement)
  if (allowed) return <>{children}</>
  if (fallback !== undefined) return <>{fallback}</>
  return (
    <AppEmptyState
      icon={<ShieldX />}
      title="Không có quyền truy cập"
      description="Bạn không có quyền xem nội dung này. Liên hệ quản trị viên nếu cần cấp quyền."
    />
  )
}

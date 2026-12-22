import type { ReactNode } from 'react'
import { useCan } from '@/hooks/use-permission'
import type { Permission, PermissionRequirement } from '@/types/permission'

export interface CanProps {
  /** Single code, or `{ anyOf }` / `{ allOf }`. */
  I?: PermissionRequirement
  /** Shorthand for `I={{ anyOf: [...] }}`. */
  anyOf?: readonly Permission[]
  /** Shorthand for `I={{ allOf: [...] }}`. */
  allOf?: readonly Permission[]
  children: ReactNode | ((allowed: boolean) => ReactNode)
  fallback?: ReactNode
}

/**
 * Renders children only when the user has the permission(s).
 * @example
 * <Can I="users.create"><AppButton>Thêm</AppButton></Can>
 * <Can anyOf={['users.update', 'users.delete']}>...</Can>
 * <Can I="users.delete">{(allowed) => <AppButton disabled={!allowed}>Xoá</AppButton>}</Can>
 */
export function Can({ I, anyOf, allOf, children, fallback = null }: CanProps) {
  const requirement: PermissionRequirement | undefined =
    I ?? (anyOf ? { anyOf } : allOf ? { allOf } : undefined)
  const allowed = useCan(requirement)
  if (typeof children === 'function') return <>{children(allowed)}</>
  return <>{allowed ? children : fallback}</>
}

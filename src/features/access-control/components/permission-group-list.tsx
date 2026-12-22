import { KeyRound, Trash2 } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { AppBadge, AppButton, AppEmptyState, AppTooltip } from '@/components/common'
import type { PermissionDto } from '../types'
import { groupPermissionsByResource } from '../utils/permission-groups'

export interface PermissionGroupListProps<T extends PermissionDto> {
  permissions: readonly T[]
  /** Extra badges/notes rendered next to a permission. */
  renderMeta?: (permission: T) => ReactNode
  /** Shows a remove button per permission when provided. */
  onRemove?: (permission: T) => void
  removeLabel?: string
  emptyTitle?: ReactNode
  emptyDescription?: ReactNode
}

/** Read-only (or removable) permission list, grouped by resource. */
export function PermissionGroupList<T extends PermissionDto>({
  permissions,
  renderMeta,
  onRemove,
  removeLabel = 'Gỡ quyền',
  emptyTitle = 'Chưa có quyền nào',
  emptyDescription,
}: PermissionGroupListProps<T>) {
  const groups = useMemo(() => groupPermissionsByResource(permissions), [permissions])

  if (groups.length === 0) {
    return <AppEmptyState icon={<KeyRound />} title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className="grid gap-4">
      {groups.map((group) => (
        <section key={group.resource} className="overflow-hidden rounded-lg border">
          <header className="flex items-center justify-between gap-2 bg-muted/50 px-4 py-2">
            <h3 className="font-medium">{group.resource}</h3>
            <AppBadge variant="secondary">{group.permissions.length}</AppBadge>
          </header>
          <ul className="divide-y">
            {group.permissions.map((permission) => (
              <li key={permission.id} className="flex items-start gap-3 px-4 py-3">
                <div className="grid min-w-0 flex-1 gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{permission.name}</span>
                    <AppBadge variant="outline">{permission.action}</AppBadge>
                    {renderMeta?.(permission)}
                  </div>
                  <code className="text-xs text-muted-foreground">{permission.code}</code>
                  {permission.description && (
                    <p className="text-sm text-muted-foreground">{permission.description}</p>
                  )}
                </div>
                {onRemove && (
                  <AppTooltip content={removeLabel}>
                    <AppButton
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`${removeLabel} ${permission.code}`}
                      onClick={() => onRemove(permission)}
                    >
                      <Trash2 className="text-destructive" />
                    </AppButton>
                  </AppTooltip>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

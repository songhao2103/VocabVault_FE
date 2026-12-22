import { Search } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import {
  AppBadge,
  AppButton,
  AppCheckbox,
  AppDialog,
  AppEmptyState,
  AppErrorState,
  AppInput,
  AppSkeletonText,
} from '@/components/common'
import type { PermissionDto } from '../types'
import { groupPermissionsByResource, matchesPermission } from '../utils/permission-groups'

export interface AddPermissionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: ReactNode
  description?: ReactNode
  /** Every permission of the system. */
  permissions: readonly PermissionDto[] | undefined
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  /** Return a reason to show the permission locked (already granted…), or null if selectable. */
  getDisabledReason?: (permission: PermissionDto) => ReactNode | null
  /** Throw to keep the dialog open. */
  onSubmit: (permissionIds: string[]) => Promise<void>
}

/** Multi-select dialog of permissions grouped by resource, with search and per-group select. */
export function AddPermissionsDialog({
  open,
  onOpenChange,
  title = 'Thêm quyền',
  description,
  ...props
}: AddPermissionsDialogProps) {
  const [submitting, setSubmitting] = useState(false)
  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="lg"
      preventClose={submitting}
    >
      {/* Mounted only while open: selection/search start fresh every time. */}
      {open && (
        <AddPermissionsForm
          {...props}
          submitting={submitting}
          setSubmitting={setSubmitting}
          onClose={() => onOpenChange(false)}
        />
      )}
    </AppDialog>
  )
}

interface AddPermissionsFormProps extends Omit<
  AddPermissionsDialogProps,
  'open' | 'onOpenChange' | 'title' | 'description'
> {
  submitting: boolean
  setSubmitting: (value: boolean) => void
  onClose: () => void
}

function AddPermissionsForm({
  permissions,
  loading,
  error,
  onRetry,
  getDisabledReason,
  onSubmit,
  submitting,
  setSubmitting,
  onClose,
}: AddPermissionsFormProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

  const groups = useMemo(
    () =>
      groupPermissionsByResource(
        (permissions ?? [])
          .filter((permission) => matchesPermission(permission, search))
          .map((permission) => ({
            ...permission,
            disabledReason: getDisabledReason?.(permission) ?? null,
          })),
      ),
    [permissions, search, getDisabledReason],
  )

  const toggle = (ids: string[], checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)))
      return next
    })

  const submit = async () => {
    setSubmitting(true)
    try {
      await onSubmit([...selected])
      onClose()
    } catch {
      // Errors are toasted by the caller; keep the dialog open to retry.
    } finally {
      setSubmitting(false)
    }
  }

  let body: ReactNode
  if (loading) body = <AppSkeletonText lines={8} />
  else if (error) body = <AppErrorState error={error} onRetry={onRetry} />
  else if (groups.length === 0) {
    body = <AppEmptyState title={search ? 'Không tìm thấy quyền phù hợp' : 'Chưa có quyền nào'} />
  } else {
    body = (
      <div className="grid gap-3">
        {groups.map((group) => {
          const selectable = group.permissions.filter((p) => !p.disabledReason).map((p) => p.id)
          const selectedCount = selectable.filter((id) => selected.has(id)).length
          const groupState =
            selectedCount === 0
              ? false
              : selectedCount === selectable.length
                ? true
                : ('indeterminate' as const)
          return (
            <section key={group.resource} className="overflow-hidden rounded-lg border">
              <header className="flex items-center justify-between gap-2 bg-muted/50 px-4 py-2">
                <AppCheckbox
                  checked={groupState}
                  disabled={selectable.length === 0 || submitting}
                  onCheckedChange={(checked) => toggle(selectable, checked)}
                  label={<span className="font-medium">{group.resource}</span>}
                />
                <span className="text-xs text-muted-foreground">
                  {selectedCount}/{selectable.length} có thể thêm
                </span>
              </header>
              <ul className="divide-y">
                {group.permissions.map((permission) => (
                  <li key={permission.id} className="px-4 py-2.5">
                    <AppCheckbox
                      checked={permission.disabledReason ? true : selected.has(permission.id)}
                      disabled={Boolean(permission.disabledReason) || submitting}
                      onCheckedChange={(checked) => toggle([permission.id], checked)}
                      label={
                        <span className="flex flex-wrap items-center gap-2">
                          <span>{permission.name}</span>
                          <AppBadge variant="outline">{permission.action}</AppBadge>
                          {permission.disabledReason && (
                            <AppBadge variant="secondary">{permission.disabledReason}</AppBadge>
                          )}
                        </span>
                      }
                      description={
                        <>
                          <code>{permission.code}</code>
                          {permission.description && <> · {permission.description}</>}
                        </>
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    )
  }

  return (
    <div className="grid gap-4 pb-1">
      <AppInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onClear={() => setSearch('')}
        placeholder="Tìm theo tên, mã, resource..."
        aria-label="Tìm quyền"
        startAdornment={<Search />}
      />
      {body}
      <div className="sticky bottom-0 -mx-6 flex items-center justify-between gap-2 border-t bg-background px-6 pt-3">
        <span className="text-sm text-muted-foreground">Đã chọn {selected.size} quyền</span>
        <div className="flex gap-2">
          <AppButton variant="outline" onClick={onClose} disabled={submitting}>
            Huỷ
          </AppButton>
          <AppButton
            onClick={() => void submit()}
            disabled={selected.size === 0}
            loading={submitting}
          >
            Thêm {selected.size > 0 ? selected.size : ''} quyền
          </AppButton>
        </div>
      </div>
    </div>
  )
}

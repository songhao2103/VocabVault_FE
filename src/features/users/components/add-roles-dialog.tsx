import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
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
import { useRoles } from '@/features/access-control'
import { matchesSearch } from '@/utils/string'

export interface AddRolesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userName: string
  /** Roles the user already has: shown locked. */
  assignedRoleIds: ReadonlySet<string>
  /** Throw to keep the dialog open. */
  onSubmit: (roleIds: string[]) => Promise<void>
}

export function AddRolesDialog({ open, onOpenChange, userName, ...props }: AddRolesDialogProps) {
  const [submitting, setSubmitting] = useState(false)
  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Gán vai trò cho "${userName}"`}
      description="Chọn các vai trò cần gán. Vai trò người dùng đã có sẽ bị khoá."
      size="lg"
      preventClose={submitting}
    >
      {open && (
        <AddRolesForm
          {...props}
          submitting={submitting}
          setSubmitting={setSubmitting}
          onClose={() => onOpenChange(false)}
        />
      )}
    </AppDialog>
  )
}

interface AddRolesFormProps extends Pick<AddRolesDialogProps, 'assignedRoleIds' | 'onSubmit'> {
  submitting: boolean
  setSubmitting: (value: boolean) => void
  onClose: () => void
}

function AddRolesForm({
  assignedRoleIds,
  onSubmit,
  submitting,
  setSubmitting,
  onClose,
}: AddRolesFormProps) {
  const { data, isPending, error, refetch } = useRoles()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

  const roles = useMemo(
    () =>
      (data ?? [])
        .filter((role) =>
          matchesSearch(`${role.name} ${role.code} ${role.description ?? ''}`, search),
        )
        .sort((a, b) => a.name.localeCompare(b.name, 'vi')),
    [data, search],
  )

  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })

  const submit = async () => {
    setSubmitting(true)
    try {
      await onSubmit([...selected])
      onClose()
    } catch {
      // Toasted by the caller; keep the dialog open.
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid gap-4 pb-1">
      <AppInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onClear={() => setSearch('')}
        placeholder="Tìm theo tên, mã..."
        aria-label="Tìm vai trò"
        startAdornment={<Search />}
      />
      {isPending ? (
        <AppSkeletonText lines={6} />
      ) : error ? (
        <AppErrorState error={error} onRetry={() => void refetch()} />
      ) : roles.length === 0 ? (
        <AppEmptyState title={search ? 'Không tìm thấy vai trò phù hợp' : 'Chưa có vai trò nào'} />
      ) : (
        <ul className="divide-y rounded-lg border">
          {roles.map((role) => {
            const assigned = assignedRoleIds.has(role.id)
            return (
              <li key={role.id} className="px-4 py-3">
                <AppCheckbox
                  checked={assigned || selected.has(role.id)}
                  disabled={assigned || submitting}
                  onCheckedChange={(checked) => toggle(role.id, checked)}
                  label={
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{role.name}</span>
                      <AppBadge variant="outline">{role.permissions.length} quyền</AppBadge>
                      {assigned && <AppBadge variant="secondary">Đã gán</AppBadge>}
                    </span>
                  }
                  description={
                    <>
                      <code>{role.code}</code>
                      {role.description && <> · {role.description}</>}
                    </>
                  }
                />
              </li>
            )
          })}
        </ul>
      )}
      <div className="sticky bottom-0 -mx-6 flex items-center justify-between gap-2 border-t bg-background px-6 pt-3">
        <span className="text-sm text-muted-foreground">Đã chọn {selected.size} vai trò</span>
        <div className="flex gap-2">
          <AppButton variant="outline" onClick={onClose} disabled={submitting}>
            Huỷ
          </AppButton>
          <AppButton
            onClick={() => void submit()}
            disabled={selected.size === 0}
            loading={submitting}
          >
            Gán {selected.size > 0 ? selected.size : ''} vai trò
          </AppButton>
        </div>
      </div>
    </div>
  )
}

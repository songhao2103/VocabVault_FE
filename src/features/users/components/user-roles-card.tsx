import { Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppSkeletonText,
  AppTooltip,
  useConfirm,
} from '@/components/common'
import { useDisclosure } from '@/hooks/use-disclosure'
import { useAddUserRoles, useRemoveUserRole, useUserRoles } from '../hooks/use-users'
import type { User } from '../types'
import { AddRolesDialog } from './add-roles-dialog'

export function UserRolesCard({ user }: { user: User }) {
  const { data: roles, isPending, error, refetch } = useUserRoles(user.id)
  const addDialog = useDisclosure()
  const addRoles = useAddUserRoles(user.id)
  const removeRole = useRemoveUserRole(user.id)
  const confirm = useConfirm()
  const assignedRoleIds = useMemo(() => new Set(roles?.map((role) => role.roleId)), [roles])

  let body
  if (isPending) body = <AppSkeletonText lines={4} />
  else if (error) body = <AppErrorState error={error} onRetry={() => refetch()} />
  else if (roles.length === 0) {
    body = (
      <AppEmptyState
        icon={<ShieldCheck />}
        title="Chưa có vai trò"
        description="Bấm “Gán vai trò” để thêm vai trò cho người dùng."
      />
    )
  } else {
    body = (
      <ul className="divide-y rounded-lg border">
        {[...roles]
          .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
          .map((role) => (
            <li key={role.roleId} className="flex items-start gap-3 px-4 py-3">
              <div className="grid min-w-0 flex-1 gap-1">
                <Link to={`/roles/${role.roleId}`} className="font-medium hover:underline">
                  {role.name}
                </Link>
                <code className="text-xs text-muted-foreground">{role.code}</code>
                {role.description && (
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                )}
              </div>
              <AppTooltip content="Gỡ vai trò">
                <AppButton
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Gỡ vai trò ${role.code}`}
                  onClick={() =>
                    void confirm({
                      title: `Gỡ vai trò "${role.name}" khỏi "${user.displayName}"?`,
                      description:
                        'Người dùng sẽ mất các quyền đến từ vai trò này (trừ quyền được cấp trực tiếp hoặc từ vai trò khác).',
                      confirmText: 'Gỡ vai trò',
                      variant: 'destructive',
                      onConfirm: () => removeRole.mutateAsync(role.roleId),
                    })
                  }
                >
                  <Trash2 className="text-destructive" />
                </AppButton>
              </AppTooltip>
            </li>
          ))}
      </ul>
    )
  }

  return (
    <AppCard
      title="Vai trò"
      description="Người dùng nhận toàn bộ quyền của các vai trò được gán"
      actions={
        <AppButton leftIcon={<Plus />} onClick={addDialog.open} disabled={isPending}>
          Gán vai trò
        </AppButton>
      }
    >
      {body}
      <AddRolesDialog
        open={addDialog.isOpen}
        onOpenChange={addDialog.onOpenChange}
        userName={user.displayName}
        assignedRoleIds={assignedRoleIds}
        onSubmit={async (ids) => {
          await addRoles.mutateAsync(ids)
        }}
      />
    </AppCard>
  )
}

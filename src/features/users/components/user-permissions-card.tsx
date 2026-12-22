import { Plus } from 'lucide-react'
import { useMemo } from 'react'
import {
  AppBadge,
  AppButton,
  AppCard,
  AppErrorState,
  AppSkeletonText,
  useConfirm,
} from '@/components/common'
import {
  AddPermissionsDialog,
  PermissionGroupList,
  usePermissions,
  useRoles,
  type PermissionDto,
} from '@/features/access-control'
import { useDisclosure } from '@/hooks/use-disclosure'
import {
  useAddUserPermissions,
  useRemoveUserPermission,
  useUserEffectivePermissions,
  useUserPermissions,
  useUserRoles,
} from '../hooks/use-users'
import type { User } from '../types'
import { describeRoleSource, getRolePermissionSources } from '../utils/permission-sources'

/** Hook shared by the "direct" and "effective" tabs. */
function useUserAccess(userId: string) {
  const direct = useUserPermissions(userId)
  const effective = useUserEffectivePermissions(userId)
  const userRoles = useUserRoles(userId)
  const allRoles = useRoles()

  const sources = useMemo(
    () =>
      getRolePermissionSources({
        userRoles: userRoles.data ?? [],
        allRoles: allRoles.data,
        directPermissions: direct.data ?? [],
        effectivePermissions: effective.data,
      }),
    [userRoles.data, allRoles.data, direct.data, effective.data],
  )

  return {
    direct,
    effective,
    sources,
    /** Locking in the add dialog is only reliable once roles + effective are known. */
    sourcesReady: userRoles.isSuccess && effective.isSuccess,
  }
}

export function UserDirectPermissionsCard({ user }: { user: User }) {
  const { direct, sources, sourcesReady } = useUserAccess(user.id)
  const allPermissions = usePermissions()
  const addDialog = useDisclosure()
  const addPermissions = useAddUserPermissions(user.id)
  const removePermission = useRemoveUserPermission(user.id)
  const confirm = useConfirm()

  const getDisabledReason = useMemo(() => {
    const directIds = new Set(direct.data?.map((permission) => permission.id))
    return (permission: PermissionDto) => {
      if (directIds.has(permission.id)) return 'Đã cấp trực tiếp'
      const roleNames = sources.get(permission.id)
      return roleNames ? `Đã có · ${describeRoleSource(roleNames)}` : null
    }
  }, [direct.data, sources])

  let body
  if (direct.isPending) body = <AppSkeletonText lines={5} />
  else if (direct.error)
    body = <AppErrorState error={direct.error} onRetry={() => direct.refetch()} />
  else {
    body = (
      <PermissionGroupList
        permissions={direct.data}
        emptyTitle="Chưa có quyền trực tiếp"
        emptyDescription="Người dùng chỉ có quyền từ các vai trò được gán."
        removeLabel="Gỡ quyền"
        renderMeta={(permission) => {
          const roleNames = sources.get(permission.id)
          return roleNames ? (
            <AppBadge variant="warning">Trùng · {describeRoleSource(roleNames)}</AppBadge>
          ) : null
        }}
        onRemove={(permission) =>
          void confirm({
            title: `Gỡ quyền "${permission.name}" khỏi "${user.displayName}"?`,
            description: sources.has(permission.id)
              ? 'Người dùng vẫn giữ quyền này thông qua vai trò.'
              : `Người dùng sẽ mất quyền ${permission.code}.`,
            confirmText: 'Gỡ quyền',
            variant: 'destructive',
            onConfirm: () => removePermission.mutateAsync(permission.id),
          })
        }
      />
    )
  }

  return (
    <AppCard
      title="Quyền trực tiếp"
      description="Quyền cấp riêng cho người dùng, ngoài quyền từ vai trò"
      actions={
        <AppButton
          leftIcon={<Plus />}
          onClick={addDialog.open}
          disabled={!direct.isSuccess || !sourcesReady}
        >
          Cấp quyền
        </AppButton>
      }
    >
      {body}
      <AddPermissionsDialog
        open={addDialog.isOpen}
        onOpenChange={addDialog.onOpenChange}
        title={`Cấp quyền cho "${user.displayName}"`}
        description="Quyền đã cấp trực tiếp hoặc đã có qua vai trò sẽ bị khoá."
        permissions={allPermissions.data}
        loading={allPermissions.isPending}
        error={allPermissions.error ?? undefined}
        onRetry={() => void allPermissions.refetch()}
        getDisabledReason={getDisabledReason}
        onSubmit={async (ids) => {
          await addPermissions.mutateAsync(ids)
        }}
      />
    </AppCard>
  )
}

export function UserEffectivePermissionsCard({ user }: { user: User }) {
  const { direct, effective, sources } = useUserAccess(user.id)
  const directIds = useMemo(() => new Set(direct.data?.map((p) => p.id)), [direct.data])

  let body
  if (effective.isPending) body = <AppSkeletonText lines={5} />
  else if (effective.error) {
    body = <AppErrorState error={effective.error} onRetry={() => effective.refetch()} />
  } else {
    body = (
      <PermissionGroupList
        permissions={effective.data}
        emptyTitle="Người dùng chưa có quyền nào"
        renderMeta={(permission) => (
          <>
            {directIds.has(permission.id) && <AppBadge variant="info">Trực tiếp</AppBadge>}
            {sources.has(permission.id) && (
              <AppBadge variant="secondary">
                {describeRoleSource(sources.get(permission.id) ?? [])}
              </AppBadge>
            )}
          </>
        )}
      />
    )
  }

  return (
    <AppCard
      title="Quyền hiệu lực"
      description="Tổng hợp quyền trực tiếp và quyền từ vai trò (chỉ xem)"
    >
      {body}
    </AppCard>
  )
}

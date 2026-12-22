import { ArrowLeft, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppSkeletonText,
  PageContainer,
  useConfirm,
} from '@/components/common'
import { useDisclosure } from '@/hooks/use-disclosure'
import { AddPermissionsDialog } from '../components/add-permissions-dialog'
import { PermissionGroupList } from '../components/permission-group-list'
import {
  useAddRolePermissions,
  usePermissions,
  useRemoveRolePermission,
  useRole,
} from '../hooks/use-access-control'
import type { PermissionDto } from '../types'

export function RoleDetailPage() {
  const { id = '' } = useParams()
  const { data: role, isPending, error, refetch } = useRole(id)
  const allPermissions = usePermissions()
  const addDialog = useDisclosure()
  const addPermissions = useAddRolePermissions(id)
  const removePermission = useRemoveRolePermission(id)
  const confirm = useConfirm()

  const getDisabledReason = useMemo(() => {
    const assignedIds = new Set(role?.permissions.map((p) => p.id))
    return (permission: PermissionDto) =>
      assignedIds.has(permission.id) ? 'Đã có trong vai trò' : null
  }, [role])

  const back = (
    <AppButton asChild variant="outline">
      <Link to="/roles">
        <ArrowLeft />
        Danh sách
      </Link>
    </AppButton>
  )

  if (isPending) {
    return (
      <PageContainer documentTitle="Chi tiết vai trò">
        <AppCard>
          <AppSkeletonText lines={6} />
        </AppCard>
      </PageContainer>
    )
  }

  if (error) {
    return (
      <PageContainer title="Chi tiết vai trò" actions={back}>
        <AppErrorState error={error} onRetry={() => refetch()} />
      </PageContainer>
    )
  }

  return (
    <PageContainer
      title={role.name}
      description={
        <>
          <code>{role.code}</code>
          {role.description && <> · {role.description}</>}
        </>
      }
      documentTitle={`Vai trò ${role.name}`}
      actions={back}
    >
      <AppCard
        title="Quyền của vai trò"
        description={`${role.permissions.length} quyền, gộp theo resource`}
        actions={
          <AppButton leftIcon={<Plus />} onClick={addDialog.open}>
            Thêm quyền
          </AppButton>
        }
      >
        <PermissionGroupList
          permissions={role.permissions}
          emptyDescription="Bấm “Thêm quyền” để gán quyền cho vai trò này."
          removeLabel="Gỡ khỏi vai trò"
          onRemove={(permission) =>
            void confirm({
              title: `Gỡ quyền "${permission.name}" khỏi vai trò "${role.name}"?`,
              description: `Người dùng thuộc vai trò này sẽ mất quyền ${permission.code} (trừ khi được cấp trực tiếp).`,
              confirmText: 'Gỡ quyền',
              variant: 'destructive',
              onConfirm: () => removePermission.mutateAsync(permission.id),
            })
          }
        />
      </AppCard>

      <AddPermissionsDialog
        open={addDialog.isOpen}
        onOpenChange={addDialog.onOpenChange}
        title={`Thêm quyền vào vai trò "${role.name}"`}
        description="Chọn các quyền cần gán. Quyền đã có trong vai trò sẽ bị khoá."
        permissions={allPermissions.data}
        loading={allPermissions.isPending}
        error={allPermissions.error ?? undefined}
        onRetry={() => void allPermissions.refetch()}
        getDisabledReason={getDisabledReason}
        onSubmit={async (ids) => {
          await addPermissions.mutateAsync(ids)
        }}
      />
    </PageContainer>
  )
}

import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppSkeletonText,
  AppTabs,
  PageContainer,
} from '@/components/common'
import {
  UserDirectPermissionsCard,
  UserEffectivePermissionsCard,
} from '../components/user-permissions-card'
import { UserRolesCard } from '../components/user-roles-card'
import { UserStatusBadge } from '../components/user-status-badge'
import { useUser } from '../hooks/use-users'

export function UserDetailPage() {
  const { id = '' } = useParams()
  const { data: user, isPending, error, refetch } = useUser(id)

  const back = (
    <AppButton asChild variant="outline">
      <Link to="/users">
        <ArrowLeft />
        Danh sách
      </Link>
    </AppButton>
  )

  if (isPending) {
    return (
      <PageContainer documentTitle="Chi tiết người dùng">
        <AppCard>
          <AppSkeletonText lines={5} />
        </AppCard>
      </PageContainer>
    )
  }

  if (error || !user) {
    return (
      <PageContainer title="Chi tiết người dùng" actions={back}>
        {error ? (
          <AppErrorState error={error} onRetry={() => refetch()} />
        ) : (
          <AppEmptyState title="Không tìm thấy người dùng" />
        )}
      </PageContainer>
    )
  }

  return (
    <PageContainer
      title={
        <span className="flex items-center gap-3">
          <AppAvatar name={user.displayName} src={user.avatar} />
          {user.displayName}
          <UserStatusBadge isLocked={user.isLocked} />
        </span>
      }
      documentTitle={user.displayName}
      description={[user.email, user.phoneNumber].filter(Boolean).join(' · ')}
      actions={back}
    >
      <AppTabs
        items={[
          { value: 'roles', label: 'Vai trò', content: <UserRolesCard user={user} /> },
          {
            value: 'permissions',
            label: 'Quyền trực tiếp',
            content: <UserDirectPermissionsCard user={user} />,
          },
          {
            value: 'effective',
            label: 'Quyền hiệu lực',
            content: <UserEffectivePermissionsCard user={user} />,
          },
        ]}
      />
    </PageContainer>
  )
}

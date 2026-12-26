import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton, AppCard, AppErrorState, AppSkeleton, AppTable } from '@/components/common'
import { UserStatusBadge, useUsers, type User } from '@/features/users'

function UserRows() {
  const { data, isPending, error, refetch } = useUsers()
  if (error) return <AppErrorState error={error} onRetry={() => refetch()} />
  if (isPending) return <AppSkeleton className="h-48 w-full" />
  return (
    <AppTable<User>
      data={data.slice(0, 5)}
      rowKey={(user) => user.id}
      columns={[
        { key: 'displayName', header: 'Người dùng' },
        { key: 'email', header: 'Email' },
        {
          key: 'status',
          header: 'Trạng thái',
          align: 'right',
          cell: (user) => <UserStatusBadge isLocked={user.isLocked} />,
        },
      ]}
    />
  )
}

export function UsersOverview() {
  return (
    <AppCard
      title="Người dùng"
      actions={
        <AppButton asChild variant="ghost" size="sm">
          <Link to="/users">
            Xem tất cả <ArrowRight />
          </Link>
        </AppButton>
      }
    >
      <UserRows />
    </AppCard>
  )
}

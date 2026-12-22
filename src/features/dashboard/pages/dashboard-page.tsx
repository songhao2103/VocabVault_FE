import { useQuery } from '@tanstack/react-query'
import { ArrowRight, UserCheck, UserPlus, UserX, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import {
  AppAlert,
  AppButton,
  AppCard,
  AppErrorState,
  AppProgress,
  AppSkeleton,
  AppTable,
  PageContainer,
} from '@/components/common'
import { UserStatusBadge, useUsers, type User } from '@/features/users'
import { useAuth } from '@/hooks/use-auth'
import { formatNumber } from '@/utils/number'
import { dashboardQueries } from '../api/dashboard.api'

function StatCard({
  label,
  value,
  icon,
  loading,
}: {
  label: string
  value?: number
  icon: ReactNode
  loading: boolean
}) {
  return (
    <AppCard>
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          {loading ? (
            <AppSkeleton className="h-8 w-20" />
          ) : (
            <p className="text-2xl font-semibold tabular-nums">{formatNumber(value)}</p>
          )}
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-5">
          {icon}
        </div>
      </div>
    </AppCard>
  )
}

function RecentUsers() {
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

export function DashboardPage() {
  const { user } = useAuth()
  const summary = useQuery(dashboardQueries.summary())

  return (
    <PageContainer
      title={`Xin chào, ${user?.displayName ?? ''}`}
      description="Tổng quan hệ thống"
      documentTitle="Tổng quan"
    >
      {summary.error ? (
        <AppErrorState error={summary.error} onRetry={() => summary.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Tổng người dùng"
            value={summary.data?.totalUsers}
            icon={<Users />}
            loading={summary.isPending}
          />
          <StatCard
            label="Đang hoạt động"
            value={summary.data?.activeUsers}
            icon={<UserCheck />}
            loading={summary.isPending}
          />
          <StatCard
            label="Đã khoá"
            value={summary.data?.lockedUsers}
            icon={<UserX />}
            loading={summary.isPending}
          />
          <StatCard
            label="Mới trong tháng"
            value={summary.data?.newUsersThisMonth}
            icon={<UserPlus />}
            loading={summary.isPending}
          />
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        <AppCard
          className="lg:col-span-2"
          title="Người dùng"
          actions={
            <AppButton asChild variant="ghost" size="sm">
              <Link to="/users">
                Xem tất cả <ArrowRight />
              </Link>
            </AppButton>
          }
        >
          <RecentUsers />
        </AppCard>
        <AppCard title="Tài nguyên" description="Dung lượng lưu trữ đã sử dụng">
          <div className="grid gap-4">
            <AppProgress
              value={summary.data?.storageUsedPercent ?? 0}
              showLabel
              variant={(summary.data?.storageUsedPercent ?? 0) > 80 ? 'warning' : 'primary'}
            />
            <AppAlert variant="success" title="Hệ thống ổn định">
              Tất cả dịch vụ hoạt động bình thường.
            </AppAlert>
          </div>
        </AppCard>
      </div>
    </PageContainer>
  )
}

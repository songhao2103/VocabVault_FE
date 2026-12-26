import { useQuery } from '@tanstack/react-query'
import { BookOpen, CalendarPlus, GraduationCap } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { AppCard, AppErrorState, AppSkeleton } from '@/components/common'
import { UNLEARNED_WORDS_PATH, WORDS_PATH } from '@/features/vocabulary'
import { formatNumber } from '@/utils/number'
import { dashboardQueries } from '../api/dashboard.api'

interface StatCardProps {
  label: string
  /** undefined: loading. */
  value: number | undefined
  icon: ReactNode
  to: string
}

function StatCard({ label, value, icon, to }: StatCardProps) {
  return (
    <Link
      to={to}
      className="rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <AppCard className="h-full transition-colors hover:bg-accent/50">
        <div className="flex items-center justify-between gap-4">
          <div className="grid gap-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            {value === undefined ? (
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
    </Link>
  )
}

export function WordStats() {
  const { data, error, refetch } = useQuery(dashboardQueries.stats())
  if (error && !data) return <AppErrorState error={error} onRetry={() => refetch()} />
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Tổng số từ" value={data?.totalWords} icon={<BookOpen />} to={WORDS_PATH} />
      <StatCard
        label="Chưa thuộc"
        value={data?.unlearnedWords}
        icon={<GraduationCap />}
        to={UNLEARNED_WORDS_PATH}
      />
      <StatCard
        label="Mới trong 7 ngày"
        value={data?.newWords}
        icon={<CalendarPlus />}
        to={WORDS_PATH}
      />
    </div>
  )
}

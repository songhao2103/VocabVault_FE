import { Play } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton, AppCard, AppProgress } from '@/components/common'
import { formatRelative } from '@/utils/date'
import { EXERCISE_HISTORY_PATH, sessionPath } from '../constants'
import { useSessions } from '../hooks/use-exercises'
import { SessionLabel } from './session-label'

const PARAMS = { page: 1, pageSize: 3, filters: { status: 'InProgress' } } as const

/** "Đang làm dở": hidden when there is nothing to resume. */
export function InProgressSessions() {
  const { data } = useSessions(PARAMS)
  if (!data || data.items.length === 0) return null

  return (
    <AppCard
      title="Đang làm dở"
      actions={
        data.totalCount > data.items.length && (
          <AppButton asChild size="sm" variant="link">
            <Link to={`${EXERCISE_HISTORY_PATH}?status=InProgress`}>
              Xem tất cả ({data.totalCount})
            </Link>
          </AppButton>
        )
      }
      contentClassName="grid gap-3"
    >
      {data.items.map((session) => {
        const done = session.answeredCount + session.reportedCount
        return (
          <div key={session.id} className="flex items-center gap-4 rounded-lg border p-3">
            <div className="grid min-w-0 flex-1 gap-1.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">
                  <SessionLabel session={session} />
                </span>
                <span className="text-xs text-muted-foreground">
                  {done}/{session.totalQuestions} câu · {formatRelative(session.createdAt)}
                </span>
              </div>
              <AppProgress size="sm" value={done} max={session.totalQuestions} />
            </div>
            <AppButton asChild size="sm" variant="outline">
              <Link to={sessionPath(session.id)}>
                <Play />
                Làm tiếp
              </Link>
            </AppButton>
          </div>
        )
      })}
    </AppCard>
  )
}

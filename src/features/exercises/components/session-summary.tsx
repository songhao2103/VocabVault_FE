import { ChevronRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import {
  AppBadge,
  AppButton,
  AppCard,
  AppProgress,
  AppSwitch,
  PageContainer,
  type AppBadgeVariant,
} from '@/components/common'
import { useTopics } from '@/features/vocabulary'
import { formatDateTime } from '@/utils/date'
import { EXERCISE_TYPE_CONFIG, EXERCISES_PATH } from '../constants'
import { useStartSession } from '../hooks/use-exercises'
import type { SessionDetail } from '../types'
import {
  getQuestionStatus,
  getQuestionTitle,
  getSessionScore,
  toSimilarRequest,
  type QuestionStatus,
} from '../utils/session'
import { SessionLabel, SessionStatusBadge } from './session-label'
import { StartErrorAlert } from './start-error-alert'

const STATUS_BADGE: Record<QuestionStatus, { label: string; variant: AppBadgeVariant }> = {
  correct: { label: 'Đúng', variant: 'success' },
  wrong: { label: 'Sai', variant: 'destructive' },
  reported: { label: 'Báo lỗi', variant: 'secondary' },
  unanswered: { label: 'Chưa làm', variant: 'outline' },
}

export interface SessionSummaryProps {
  detail: SessionDetail
  onOpenQuestion: (index: number) => void
}

export function SessionSummary({ detail, onOpenQuestion }: SessionSummaryProps) {
  const { session, questions } = detail
  const [onlyWrong, setOnlyWrong] = useState(false)
  const { data: topics } = useTopics()
  const { start, isPending, error } = useStartSession()

  const { correct, total, percent } = getSessionScore(session)
  const topicName = topics?.find((topic) => topic.id === session.topicId)?.name
  const undone = session.totalQuestions - session.answeredCount - session.reportedCount
  const wrong = session.answeredCount - session.correctCount
  const rows = questions
    .map((question, index) => ({ question, index, status: getQuestionStatus(question) }))
    .filter((row) => !onlyWrong || row.status === 'wrong')
  const startSimilar = () => start(toSimilarRequest(detail))

  return (
    <PageContainer title="Kết quả" width="narrow">
      <AppCard
        title={<SessionLabel session={session} />}
        description={[topicName, formatDateTime(session.createdAt)].filter(Boolean).join(' · ')}
        actions={<SessionStatusBadge status={session.status} />}
        contentClassName="grid gap-4"
      >
        {percent === null ? (
          <p className="text-muted-foreground">Không có câu nào được tính điểm.</p>
        ) : (
          <div className="grid gap-2">
            <p className="flex items-baseline gap-2">
              <span className="text-4xl font-semibold tabular-nums">{percent}%</span>
              <span className="text-muted-foreground">
                đúng {correct}/{total} câu{undone > 0 && ' đã làm'}
              </span>
            </p>
            <AppProgress value={correct} max={total} variant="success" />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <AppBadge variant="success">{correct} đúng</AppBadge>
          <AppBadge variant="destructive">{wrong} sai</AppBadge>
          {session.reportedCount > 0 && (
            <AppBadge variant="secondary">{session.reportedCount} báo lỗi</AppBadge>
          )}
          {undone > 0 && <AppBadge variant="outline">{undone} chưa làm</AppBadge>}
        </div>
        {error && !isPending && <StartErrorAlert error={error} onRetry={startSimilar} />}
        <div className="flex flex-wrap gap-3">
          <AppButton
            leftIcon={<RotateCcw />}
            loading={isPending}
            loadingText="Đang tạo bài..."
            onClick={startSimilar}
          >
            Làm bài tương tự
          </AppButton>
          <AppButton asChild variant="outline">
            <Link to={EXERCISES_PATH}>Về trang chọn bài</Link>
          </AppButton>
        </div>
      </AppCard>

      <AppCard
        title="Các câu"
        actions={
          <label className="flex items-center gap-2 text-sm">
            <AppSwitch checked={onlyWrong} onCheckedChange={setOnlyWrong} />
            Chỉ câu sai
          </label>
        }
        contentClassName="grid gap-2"
      >
        {rows.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">Không có câu sai.</p>
        )}
        {rows.map(({ question, index, status }) => (
          <button
            key={question.id}
            type="button"
            onClick={() => onOpenQuestion(index)}
            className="flex items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="w-5 text-center text-muted-foreground tabular-nums">{index + 1}</span>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{getQuestionTitle(question)}</span>
              <span className="text-xs text-muted-foreground">
                {EXERCISE_TYPE_CONFIG[question.type].label}
              </span>
            </span>
            <AppBadge variant={STATUS_BADGE[status].variant}>{STATUS_BADGE[status].label}</AppBadge>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </AppCard>
    </PageContainer>
  )
}

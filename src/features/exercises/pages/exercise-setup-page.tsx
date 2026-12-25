import { History, Play, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppInput,
  AppLoading,
  AppSelect,
  AppSkeleton,
  PageContainer,
} from '@/components/common'
import { useTopics } from '@/features/vocabulary'
import { InProgressSessions } from '../components/in-progress-sessions'
import { StartErrorAlert } from '../components/start-error-alert'
import { TypePicker } from '../components/type-picker'
import { COUNT_LIMITS, EXERCISE_HISTORY_PATH } from '../constants'
import { useExerciseTypes, useStartSession } from '../hooks/use-exercises'
import type { ExerciseType } from '../types'
import { getTypeLock } from '../utils/session'

const ALL_TOPICS = 'all'

export function ExerciseSetupPage() {
  const [topicId, setTopicId] = useState<string | null>(null)
  const [countText, setCountText] = useState(String(COUNT_LIMITS.default))
  const [picked, setPicked] = useState<ExerciseType[]>([])

  const { data: topics } = useTopics()
  const types = useExerciseTypes(topicId)
  const { start, isPending, error, request } = useStartSession()

  const available = (types.data ?? [])
    .filter((info) => getTypeLock(info) === null)
    .map((info) => info.type)
  // Types locked by a change of topic are no longer selected.
  const selected = picked.filter((type) => available.includes(type))

  const count = Number(countText)
  const countValid =
    Number.isInteger(count) && count >= COUNT_LIMITS.min && count <= COUNT_LIMITS.max
  const canStart = countValid && available.length > 0 && !isPending

  const toggle = (type: ExerciseType) =>
    setPicked(
      selected.includes(type) ? selected.filter((item) => item !== type) : [...selected, type],
    )

  return (
    <PageContainer
      title="Bài tập"
      description="Ôn các từ trong sổ từ vựng của bạn"
      actions={
        <AppButton asChild variant="outline">
          <Link to={EXERCISE_HISTORY_PATH}>
            <History />
            Lịch sử
          </Link>
        </AppButton>
      }
    >
      <InProgressSessions />

      <AppCard title="Tạo bài mới" contentClassName="grid gap-5">
        <div className="flex flex-wrap items-start gap-4">
          <label className="grid w-full gap-1.5 text-sm font-medium sm:w-64">
            Chủ đề
            <AppSelect
              aria-label="Chủ đề"
              disabled={isPending}
              options={[
                { value: ALL_TOPICS, label: 'Tất cả từ của tôi' },
                ...(topics ?? []).map((topic) => ({ value: topic.id, label: topic.name })),
              ]}
              value={topicId ?? ALL_TOPICS}
              onValueChange={(value) => setTopicId(value === ALL_TOPICS ? null : value)}
            />
          </label>
          <label className="grid w-full gap-1.5 text-sm font-medium sm:w-40">
            Số câu
            <AppInput
              type="number"
              inputMode="numeric"
              min={COUNT_LIMITS.min}
              max={COUNT_LIMITS.max}
              value={countText}
              invalid={!countValid}
              disabled={isPending}
              onChange={(event) => setCountText(event.target.value)}
            />
            {!countValid && (
              <span className="text-xs font-normal text-destructive">
                Nhập số từ {COUNT_LIMITS.min} đến {COUNT_LIMITS.max}
              </span>
            )}
          </label>
        </div>

        {types.isPending ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 9 }, (_, index) => (
              <AppSkeleton key={index} className="h-24" />
            ))}
          </div>
        ) : types.data ? (
          <TypePicker
            types={types.data}
            selected={selected}
            onToggle={toggle}
            disabled={isPending}
          />
        ) : (
          <AppErrorState error={types.error} onRetry={() => void types.refetch()} />
        )}

        {types.data && available.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Chưa có dạng bài nào đủ dữ liệu. Hãy thêm từ vào sổ hoặc chọn chủ đề khác.
          </p>
        )}
        {error && !isPending && (
          <StartErrorAlert error={error} onRetry={() => request && start(request)} />
        )}

        <div className="flex flex-wrap items-center gap-3">
          <AppButton
            leftIcon={<Play />}
            disabled={!canStart || selected.length === 0}
            onClick={() => start({ types: selected, topicId, count })}
          >
            {selected.length > 0 ? `Bắt đầu (${selected.length} dạng)` : 'Bắt đầu'}
          </AppButton>
          <AppButton
            variant="outline"
            leftIcon={<Shuffle />}
            disabled={!canStart}
            onClick={() => start({ types: [], topicId, count })}
          >
            Ôn tổng hợp
          </AppButton>
          {isPending && <AppLoading size="sm" text="Đang tạo bài, có thể mất một lúc..." />}
        </div>
      </AppCard>
    </PageContainer>
  )
}

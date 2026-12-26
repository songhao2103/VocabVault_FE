import { useQuery } from '@tanstack/react-query'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton, AppCard, AppEmptyState, AppErrorState, AppSkeleton } from '@/components/common'
import {
  UNLEARNED_WORDS_PATH,
  WordListenButton,
  wordPath,
  type WordSummary,
} from '@/features/vocabulary'
import { dashboardQueries } from '../api/dashboard.api'

const LIMIT = 10
const GRID = 'grid gap-2 md:grid-cols-2'

/** The whole row opens the word, except its listen button. */
function WordRow({ word }: { word: WordSummary }) {
  return (
    <li className="relative flex min-w-0 items-center gap-2 rounded-lg border p-2 transition-colors hover:bg-accent/50">
      <WordListenButton word={word} className="relative z-10" />
      <div className="grid min-w-0 flex-1">
        <Link
          to={wordPath(word.id)}
          className="truncate font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
        >
          {word.text}
        </Link>
        <span className="truncate text-sm text-muted-foreground">
          {word.vietnameseMeanings.join('; ') || 'Chưa có nghĩa'}
        </span>
      </div>
    </li>
  )
}

function WordRows() {
  const { data, error, refetch } = useQuery(dashboardQueries.unlearnedWords(LIMIT))
  if (!data) {
    if (error) return <AppErrorState error={error} onRetry={() => refetch()} />
    return (
      <div className={GRID} aria-busy="true" aria-label="Đang tải">
        {Array.from({ length: LIMIT }, (_, index) => (
          <AppSkeleton key={index} className="h-15 rounded-lg" />
        ))}
      </div>
    )
  }
  if (data.length === 0) {
    return (
      <AppEmptyState
        icon={<GraduationCap />}
        title="Không có từ nào chưa thuộc"
        description="Thêm từ mới vào sổ để tiếp tục học."
      />
    )
  }
  return (
    <ul className={GRID}>
      {data.map((word) => (
        <WordRow key={word.id} word={word} />
      ))}
    </ul>
  )
}

export function UnlearnedWords() {
  return (
    <AppCard
      title="Từ chưa thuộc"
      description="Từ thêm lâu nhất hiện trước"
      actions={
        <AppButton asChild variant="ghost" size="sm">
          <Link to={UNLEARNED_WORDS_PATH}>
            Xem tất cả <ArrowRight />
          </Link>
        </AppButton>
      }
    >
      <WordRows />
    </AppCard>
  )
}

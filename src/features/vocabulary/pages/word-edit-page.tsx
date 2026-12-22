import { ArrowLeft, SearchX } from 'lucide-react'
import { Link, useParams } from 'react-router'
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppSkeletonText,
  PageContainer,
} from '@/components/common'
import { isAppErrorKind } from '@/services'
import { WordEditor } from '../components/word-editor'
import { WORDS_PATH } from '../constants'
import { useWord } from '../hooks/use-vocabulary'

/** The detail screen is the edit screen. */
export function WordEditPage() {
  const { id = '' } = useParams()
  const { data: word, isPending, error, refetch } = useWord(id)

  const back = (
    <AppButton asChild variant="outline">
      <Link to={WORDS_PATH}>
        <ArrowLeft />
        Danh sách
      </Link>
    </AppButton>
  )

  // 404: missing, deleted (maybe in another tab) or owned by someone else.
  if (isAppErrorKind(error, 'not_found')) {
    return (
      <PageContainer title="Chi tiết từ" actions={back}>
        <AppCard>
          <AppEmptyState
            icon={<SearchX />}
            title="Không tìm thấy từ vựng"
            description="Từ này không tồn tại hoặc đã bị xoá."
            action={back}
          />
        </AppCard>
      </PageContainer>
    )
  }

  if (word) return <WordEditor key={word.id} mode="edit" word={word} />

  if (isPending) {
    return (
      <PageContainer documentTitle="Chi tiết từ">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="grid gap-6">
            <AppCard>
              <AppSkeletonText lines={3} />
            </AppCard>
            <AppCard>
              <AppSkeletonText lines={6} />
            </AppCard>
          </div>
          <AppCard>
            <AppSkeletonText lines={4} />
          </AppCard>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer title="Chi tiết từ" actions={back}>
      <AppErrorState error={error} onRetry={() => refetch()} />
    </PageContainer>
  )
}

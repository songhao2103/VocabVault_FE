import { Link, useParams } from 'react-router'
import { AppButton, AppCard, AppErrorState, AppLoading, PageContainer } from '@/components/common'
import { isAppErrorKind } from '@/services'
import { SessionPlayer } from '../components/session-player'
import { EXERCISES_PATH } from '../constants'
import { useSession } from '../hooks/use-exercises'

export function ExerciseSessionPage() {
  const { id = '' } = useParams()
  const { data, error, refetch } = useSession(id)
  const notFound = isAppErrorKind(error, 'not_found')

  if (data && !notFound) return <SessionPlayer key={data.session.id} detail={data} />
  if (!error) return <AppLoading variant="page" text="Đang tải bài..." />
  return (
    <PageContainer width="narrow">
      <AppCard contentClassName="grid justify-items-center gap-2">
        <AppErrorState
          error={error}
          title={notFound ? 'Không tìm thấy bài này' : undefined}
          onRetry={notFound ? undefined : () => void refetch()}
        />
        <AppButton asChild variant="outline">
          <Link to={EXERCISES_PATH}>Về trang chọn bài</Link>
        </AppButton>
      </AppCard>
    </PageContainer>
  )
}

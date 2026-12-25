import { PageContainer } from '@/components/common'
import { SessionTable } from '../components/session-table'

export function ExerciseHistoryPage() {
  return (
    <PageContainer
      title="Lịch sử làm bài"
      description="Mở một bài để làm tiếp hoặc xem lại. Lọc theo dạng bài không gồm các bài ôn tổng hợp."
      width="full"
    >
      <SessionTable />
    </PageContainer>
  )
}

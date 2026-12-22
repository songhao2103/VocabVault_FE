import { Plus, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton, PageContainer } from '@/components/common'
import { WordTable } from '../components/word-table'
import { AI_ASSISTANT_PATH, NEW_WORD_PATH } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'

export function WordsListPage() {
  const { allowed: aiAllowed } = useAiAccess()
  return (
    <PageContainer
      title="Sổ từ vựng"
      description="Các từ bạn đã lưu; mở một từ để xem và chỉnh sửa đầy đủ"
      width="full"
      actions={
        <>
          {aiAllowed && (
            <AppButton asChild variant="outline">
              <Link to={AI_ASSISTANT_PATH}>
                <Sparkles />
                Tra từ bằng AI
              </Link>
            </AppButton>
          )}
          <AppButton asChild>
            <Link to={NEW_WORD_PATH}>
              <Plus />
              Thêm từ
            </Link>
          </AppButton>
        </>
      }
    >
      <WordTable />
    </PageContainer>
  )
}

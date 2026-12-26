import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { AppButton, Can, PageContainer } from '@/components/common'
import { USER_PERMISSIONS } from '@/features/users'
import { NEW_WORD_PATH, VOCABULARY_PERMISSIONS } from '@/features/vocabulary'
import { useAuth } from '@/hooks/use-auth'
import { UnlearnedWords } from '../components/unlearned-words'
import { UsersOverview } from '../components/users-overview'
import { WordStats } from '../components/word-stats'

/** Open to everyone: each part shows only with the permission of its API. */
export function DashboardPage() {
  const { user } = useAuth()

  return (
    <PageContainer
      title={`Xin chào, ${user?.displayName ?? ''}`}
      description="Tổng quan"
      documentTitle="Tổng quan"
      actions={
        <Can allOf={[VOCABULARY_PERMISSIONS.view, VOCABULARY_PERMISSIONS.create]}>
          <AppButton asChild>
            <Link to={NEW_WORD_PATH}>
              <Plus /> Thêm từ
            </Link>
          </AppButton>
        </Can>
      }
    >
      <Can I={VOCABULARY_PERMISSIONS.view}>
        <WordStats />
        <UnlearnedWords />
      </Can>
      <Can I={USER_PERMISSIONS.view}>
        <UsersOverview />
      </Can>
    </PageContainer>
  )
}

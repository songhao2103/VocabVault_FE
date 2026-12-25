import { ShieldX } from 'lucide-react'
import { Outlet } from 'react-router'
import { AppCard, AppEmptyState, AppLoading } from '@/components/common'
import { useCan } from '@/hooks/use-permission'
import { useUserStore } from '@/stores/user.store'
import { EXERCISE_PERMISSION } from '../constants'

/** Every exercise page needs `Exercise.Use`; waits for the permissions to load. */
export function ExerciseGate() {
  const allowed = useCan(EXERCISE_PERMISSION)
  const status = useUserStore((s) => s.permissionsStatus)
  if (allowed) return <Outlet />
  if (status === 'idle' || status === 'loading') return <AppLoading variant="page" />
  return (
    <AppCard>
      <AppEmptyState
        icon={<ShieldX />}
        title="Bạn chưa có quyền làm bài tập"
        description={`Liên hệ quản trị viên để được cấp quyền ${EXERCISE_PERMISSION}.`}
      />
    </AppCard>
  )
}

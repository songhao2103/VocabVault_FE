import { AppBadge } from '@/components/common'
import { EXERCISE_TYPE_CONFIG, SESSION_STATUS_CONFIG } from '../constants'
import type { ExerciseSession, SessionStatus } from '../types'

export function SessionLabel({ session }: { session: Pick<ExerciseSession, 'type'> }) {
  return <>{session.type ? EXERCISE_TYPE_CONFIG[session.type].label : 'Ôn tổng hợp'}</>
}

export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  const { label, badge } = SESSION_STATUS_CONFIG[status]
  return <AppBadge variant={badge}>{label}</AppBadge>
}

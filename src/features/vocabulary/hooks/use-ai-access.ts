import { useCan } from '@/hooks/use-permission'
import { useUserStore } from '@/stores/user.store'
import { AI_PERMISSION } from '../api/ai.api'

/**
 * Every AI button is hidden without `AiAssistant.Use` (AI.md §2).
 * `pending`: permissions still loading (render nothing yet, no flicker).
 */
export function useAiAccess() {
  const allowed = useCan(AI_PERMISSION)
  const status = useUserStore((s) => s.permissionsStatus)
  return { allowed, pending: !allowed && (status === 'idle' || status === 'loading') }
}

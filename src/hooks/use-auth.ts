import { useShallow } from 'zustand/react/shallow'
import { useAuthStore } from '@/stores/auth.store'
import { useUserStore } from '@/stores/user.store'

/**
 * Read-only view of the session for components. Actions that talk to the
 * backend (login, logout) live in the auth feature's mutation hooks.
 */
export function useAuth() {
  const status = useAuthStore((s) => s.status)
  const { user, roleNames } = useUserStore(
    useShallow((s) => ({ user: s.user, roleNames: s.roleNames })),
  )

  return {
    user,
    roleNames,
    status,
    isAuthenticated: status === 'authenticated' && user !== null,
    isInitializing: status === 'idle' || status === 'authenticating',
  }
}

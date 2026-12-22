import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import type { AuthStatus, AuthTokens, AuthUser } from '@/types/auth'
import { createSelectors } from './create-selectors'

/**
 * Authentication state: tokens, the user snapshot returned by login, and the
 * session status. The snapshot is persisted because the backend has no "me"
 * endpoint to reload it after a page refresh.
 *
 * Security note: persisting tokens in localStorage is convenient but exposed
 * to XSS. Prefer an HttpOnly refresh-token cookie when the backend supports it.
 */
interface AuthState {
  tokens: AuthTokens | null
  user: AuthUser | null
  status: AuthStatus
}

interface AuthActions {
  setTokens: (tokens: AuthTokens) => void
  setSession: (tokens: AuthTokens, user: AuthUser) => void
  setStatus: (status: AuthStatus) => void
  clear: () => void
}

const initialState: AuthState = { tokens: null, user: null, status: 'idle' }

const useAuthStoreBase = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      ...initialState,
      setTokens: (tokens) => set({ tokens }),
      setSession: (tokens, user) => set({ tokens, user }),
      setStatus: (status) => set({ status }),
      clear: () => set({ tokens: null, user: null, status: 'unauthenticated' }),
    }),
    {
      name: STORAGE_KEYS.auth,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ tokens: state.tokens, user: state.user }),
      version: 2,
      // v1 stored tokens without a user snapshot: such a session cannot be restored.
      migrate: () => ({ tokens: null, user: null }),
    },
  ),
)

export const useAuthStore = createSelectors(useAuthStoreBase)

export const authSelectors = {
  accessToken: (state: AuthState) => state.tokens?.accessToken ?? null,
  isAuthenticated: (state: AuthState) => state.status === 'authenticated',
  isTokenExpired: (state: AuthState, skewMs = 30_000) =>
    state.tokens?.expiresAt !== undefined && state.tokens.expiresAt - skewMs <= Date.now(),
}

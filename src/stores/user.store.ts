import { create } from 'zustand'
import type { AuthUser } from '@/types/auth'
import { resolvePermissions } from '@/utils/permission'
import { createSelectors } from './create-selectors'

/**
 * Current principal used for authorization UX (who am I, what can I do).
 * It is a snapshot set at login/session bootstrap: NOT a cache of server
 * data. Editable profile data belongs in TanStack Query.
 */
interface UserState {
  user: AuthUser | null
  /** Effective permissions (direct ∪ roles), computed once per change. */
  permissions: ReadonlySet<string>
  roleNames: readonly string[]
  /**
   * Loading state of the server-side permissions (`GET /users/me/permissions`).
   * UI gated by a permission should wait for `ready` before deciding.
   */
  permissionsStatus: PermissionsStatus
}

export type PermissionsStatus = 'idle' | 'loading' | 'ready' | 'error'

interface UserActions {
  setUser: (user: AuthUser | null) => void
  setPermissionsStatus: (status: PermissionsStatus) => void
  /** Effective permission codes from the server (replaces the snapshot ones). */
  setGrantedPermissions: (codes: readonly string[]) => void
}

const EMPTY_SET: ReadonlySet<string> = new Set()

const useUserStoreBase = create<UserState & UserActions>()((set) => ({
  user: null,
  permissions: EMPTY_SET,
  roleNames: [],
  permissionsStatus: 'idle',
  setUser: (user) =>
    set({
      user,
      permissions: user ? resolvePermissions(user) : EMPTY_SET,
      roleNames: user?.roles.map((role) => role.name) ?? [],
      permissionsStatus: 'idle',
    }),
  setPermissionsStatus: (permissionsStatus) => set({ permissionsStatus }),
  setGrantedPermissions: (codes) =>
    set((state) => ({
      permissions: new Set([...(state.user ? resolvePermissions(state.user) : []), ...codes]),
      permissionsStatus: 'ready',
    })),
}))

export const useUserStore = createSelectors(useUserStoreBase)

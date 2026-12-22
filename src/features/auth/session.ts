import type { QueryClient } from '@tanstack/react-query'
import { appToast } from '@/components/common'
import { AppError, isAppError, registerAuthHandlers } from '@/services'
import { authSelectors, useAuthStore } from '@/stores/auth.store'
import { useUserStore } from '@/stores/user.store'
import type { AuthTokens, AuthUser } from '@/types/auth'
import { authApi } from './api/auth.api'
import { toAuthTokens } from './mappers'

let queryClientRef: QueryClient | null = null

export const ACCOUNT_LOCKED_CODE = 'Auth.AccountLocked'
/** Returned by login/refresh when the account is locked. */
export const USER_LOCKED_CODE = 'Auth.UserLocked'
export const USER_NOT_FOUND_CODE = 'User.NotFound'

/** Name of the cross-tab lock that serializes token refreshes (Web Locks API). */
const REFRESH_LOCK_NAME = 'vocabvault:auth-refresh'

/** Why the last refresh failed: picks the message shown when the session ends. */
let refreshFailure: 'expired' | 'locked' = 'expired'

/**
 * Stores tokens + user (both come from the login response) and marks the
 * session authenticated. A locked account never gets a session.
 */
export function startSession(tokens: AuthTokens, user: AuthUser): void {
  if (user.isLocked) {
    endSession()
    throw new AppError({
      kind: 'forbidden',
      code: ACCOUNT_LOCKED_CODE,
      message: 'Tài khoản của bạn đã bị khoá. Vui lòng liên hệ quản trị viên.',
    })
  }
  const auth = useAuthStore.getState()
  auth.setSession(tokens, user)
  useUserStore.getState().setUser(user)
  auth.setStatus('authenticated')
  void refreshMyPermissions()
}

/**
 * Loads the effective permissions of the signed-in user. Called after login and
 * on app start; call it again whenever the permissions may have changed.
 * A failure leaves the user without server permissions (gated UI stays hidden).
 */
export async function refreshMyPermissions(): Promise<void> {
  const store = useUserStore.getState()
  const userId = store.user?.id
  if (!userId) return
  store.setPermissionsStatus('loading')
  try {
    const permissions = await authApi.myPermissions()
    // The session may have ended or changed meanwhile.
    if (useUserStore.getState().user?.id !== userId) return
    useUserStore.getState().setGrantedPermissions(permissions.map((item) => item.code))
  } catch (error) {
    if (useUserStore.getState().user?.id !== userId) return
    if (isAppError(error) && error.code === USER_NOT_FOUND_CODE) {
      endSession()
      appToast.warning('Tài khoản không còn tồn tại. Vui lòng đăng nhập lại.')
      return
    }
    useUserStore.getState().setPermissionsStatus('error')
  }
}

/** Clears every trace of the session (tokens, user, cached server data). */
export function endSession(): void {
  useAuthStore.getState().clear()
  useUserStore.getState().setUser(null)
  queryClientRef?.clear()
}

/**
 * Logout: ends the session locally first (the UI must not wait for the network),
 * then revokes the refresh token on the server. The server answers 200 even for an
 * unknown or revoked token, and a failed call changes nothing locally.
 */
export async function signOut(): Promise<void> {
  const refreshToken = useAuthStore.getState().tokens?.refreshToken
  endSession()
  if (!refreshToken) return
  try {
    await authApi.logout(refreshToken)
  } catch {
    // Best effort: the local session is already gone.
  }
}

/**
 * Runs `task` while holding a lock shared by every tab of the app. Refresh tokens
 * are single use and the server revokes every session of the user when one is
 * reused, so two tabs must never refresh with the same token.
 * Within a tab, `refreshAccessTokenOnce` (services) already makes it single-flight.
 */
function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  return locks ? locks.request(REFRESH_LOCK_NAME, task) : task()
}

/**
 * `POST /api/Auth/refresh` with the stored refresh token; stores the new pair.
 * Resolves with the new access token, or null when the session cannot be renewed.
 */
function refreshTokens(): Promise<string | null> {
  const usedRefreshToken = useAuthStore.getState().tokens?.refreshToken
  return withRefreshLock(async () => {
    // Another tab may have rotated (or cleared) the tokens while this one waited:
    // reload them from storage before using the refresh token.
    await useAuthStore.persist.rehydrate()
    const tokens = useAuthStore.getState().tokens
    if (!tokens?.refreshToken) return null
    if (usedRefreshToken && tokens.refreshToken !== usedRefreshToken) return tokens.accessToken

    try {
      const pair = await authApi.refresh(tokens.refreshToken)
      const next = toAuthTokens(pair)
      useAuthStore.getState().setTokens(next)
      return next.accessToken
    } catch (error) {
      if (isAppError(error) && error.code === USER_LOCKED_CODE) refreshFailure = 'locked'
      return null
    }
  })
}

/**
 * App start: restore the session from persisted tokens + user snapshot.
 * The access token is opaque and not validated here: if it has expired, the
 * first request gets a 401 and is refreshed then replayed (see setupAuthBridge).
 */
export async function initializeSession(): Promise<void> {
  const { tokens, user } = useAuthStore.getState()
  if (!tokens?.accessToken || !user) {
    endSession()
    return
  }
  try {
    startSession(tokens, user)
  } catch {
    // Locked account: endSession() already reset state.
  }
}

/**
 * Connects the HTTP layer to this feature (token, refresh, expiry).
 * Called once by the app at startup.
 */
export function setupAuthBridge(queryClient: QueryClient): () => void {
  queryClientRef = queryClient
  return registerAuthHandlers({
    getAccessToken: () => authSelectors.accessToken(useAuthStore.getState()),
    // A 401 triggers this once (shared by concurrent 401s), then the request is
    // replayed with the new token. Null ends the session (onSessionExpired).
    refreshAccessToken: refreshTokens,
    onSessionExpired: () => {
      const reason = refreshFailure
      refreshFailure = 'expired'
      const wasAuthenticated = useAuthStore.getState().status === 'authenticated'
      endSession()
      if (!wasAuthenticated) return
      if (reason === 'locked') {
        appToast.warning('Tài khoản của bạn đã bị khoá. Vui lòng liên hệ quản trị viên.')
      } else {
        appToast.warning('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      }
    },
  })
}

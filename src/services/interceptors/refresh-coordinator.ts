import { getAuthHandlers } from '../api/auth-bridge'

let inFlight: Promise<string | null> | null = null

/**
 * Single-flight token refresh: concurrent callers share one refresh request.
 * Resolves with the new access token, or null if the session cannot be renewed.
 */
export function refreshAccessTokenOnce(): Promise<string | null> {
  inFlight ??= getAuthHandlers()
    .refreshAccessToken()
    .catch(() => null)
    .finally(() => {
      inFlight = null
    })
  return inFlight
}

/**
 * Inversion point between the HTTP layer (shared) and the auth feature.
 * The HTTP client never imports the auth feature: the feature registers
 * these handlers at startup instead.
 */
export interface AuthHandlers {
  /** Current access token, or null when signed out. */
  getAccessToken: () => string | null | undefined
  /**
   * Obtains a new access token (e.g. POST /auth/refresh). Resolve with the new
   * token, or `null` when the session cannot be renewed.
   */
  refreshAccessToken: () => Promise<string | null>
  /** Called once when the session is definitively invalid (refresh failed). */
  onSessionExpired: () => void
  /** Optional: lets requests refresh proactively instead of waiting for a 401. */
  isAccessTokenExpired?: () => boolean
}

const noopHandlers: AuthHandlers = {
  getAccessToken: () => null,
  refreshAccessToken: () => Promise.resolve(null),
  onSessionExpired: () => undefined,
}

let handlers: AuthHandlers = noopHandlers

export function registerAuthHandlers(next: AuthHandlers): () => void {
  handlers = next
  return () => {
    handlers = noopHandlers
  }
}

export function getAuthHandlers(): AuthHandlers {
  return handlers
}

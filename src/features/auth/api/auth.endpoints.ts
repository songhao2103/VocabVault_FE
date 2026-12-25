/**
 * Endpoint convention: one constants object per feature, relative to the API base URL
 * (`/api`). The backend routes are `/api/{controller}`, so the casing follows the controller.
 */
export const AUTH_ENDPOINTS = {
  /** Creates the account and signs it in: same response as login. */
  register: '/Auth/register',
  login: '/Auth/login',
  /** Signs in with a Google ID token; creates the account the first time. */
  google: '/Auth/google',
  /** Exchanges the refresh token for a new token pair (rotation: the old one is revoked). */
  refresh: '/Auth/refresh',
  /** Revokes the refresh token. Always succeeds, even for an unknown/revoked token. */
  logout: '/Auth/logout',
  /** Effective permissions of the signed-in user (roles ∪ direct). */
  myPermissions: '/users/me/permissions',
} as const

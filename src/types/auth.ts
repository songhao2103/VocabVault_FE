import type { Role } from './permission'

/**
 * The authenticated principal as the frontend needs it for UX decisions.
 * Map your backend's "me" response to this shape in the auth feature's mapper.
 */
export interface AuthUser {
  id: string
  userName: string
  displayName: string
  email: string
  phoneNumber?: string
  avatarUrl?: string
  isLocked?: boolean
  roles: Role[]
  /** Permissions granted directly to the user (not through a role). */
  permissions: string[]
}

export interface AuthTokens {
  accessToken: string
  refreshToken?: string
  /** Absolute expiry time of the access token, epoch milliseconds. */
  expiresAt?: number
}

export type AuthStatus = 'idle' | 'authenticating' | 'authenticated' | 'unauthenticated'

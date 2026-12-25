import type { AuthTokens, AuthUser } from '@/types/auth'
import type { TokenPairDto, UserInfoDto, ValueObject } from './types'

/** Reads a C# value object (`{ value }`) or a plain value. */
export function readValueObject<T>(input: ValueObject<T> | null | undefined): T | undefined {
  if (input === null || input === undefined) return undefined
  if (typeof input === 'object' && 'value' in input) return input.value
  return input
}

/**
 * Login and refresh responses. The access token is opaque to the FE: no decoding,
 * so no known expiry (an expired token is detected by its 401, then refreshed).
 */
export function toAuthTokens(response: TokenPairDto): AuthTokens {
  return {
    accessToken: response.accesstoken,
    refreshToken: response.refreshToken ?? undefined,
  }
}

/**
 * The backend sends no roles/permissions yet, so the user has none: anything
 * gated by `<Can>` / `handle.permission` stays hidden until the API adds them.
 */
export function toAuthUser(info: UserInfoDto): AuthUser {
  const email = readValueObject(info.email) ?? ''
  return {
    id: info.id,
    userName: info.userName ?? email,
    displayName: info.userName || email,
    email,
    phoneNumber: readValueObject(info.phoneNumber),
    avatarUrl: info.avatar ?? undefined,
    isLocked: info.isLocked,
    roles: [],
    permissions: [],
  }
}

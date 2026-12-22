import type { ValueObject } from '@/features/auth'

/**
 * `data` item of `GET /api/users`. Email/phone may arrive as C# value
 * objects (`{ value }`) like in the login response: mapped by `toUser`.
 */
export interface UserDto {
  id: string
  email: ValueObject
  phoneNumber: ValueObject | null
  userName: string | null
  avatar: string | null
  isLocked: boolean
}

/** User as used by the UI. */
export interface User {
  id: string
  email: string
  phoneNumber: string | null
  userName: string | null
  avatar: string | null
  isLocked: boolean
  /** userName, falling back to email. */
  displayName: string
}

export interface UserRoleDto {
  roleId: string
  code: string
  name: string
  description: string | null
}

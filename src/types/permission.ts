/**
 * Permission registry.
 *
 * The base does NOT hardcode business permissions. Each feature augments this
 * interface with its own permission codes, which narrows `Permission` from
 * `string` to a union of every registered code (compile-time checked):
 *
 * ```ts
 * declare module '@/types/permission' {
 *   interface PermissionRegistry extends Record<UserPermission, true> {}
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PermissionRegistry {}

export type Permission = [keyof PermissionRegistry] extends [never]
  ? string
  : Extract<keyof PermissionRegistry, string>

/** Wildcard grants every permission (e.g. for a super admin). */
export const WILDCARD_PERMISSION = '*'

export interface Role {
  id: string
  name: string
  permissions: string[]
}

/** Requirement used by guards: one code, or a list with an `any`/`all` mode. */
export type PermissionRequirement =
  Permission | { anyOf: readonly Permission[] } | { allOf: readonly Permission[] }

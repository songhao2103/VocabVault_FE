import type { ID } from '@/types/common'

/**
 * Query key factory: one per feature/resource, hierarchical so invalidation
 * can target everything, all lists, or one detail.
 *
 * users.all            → ['users']
 * users.lists()        → ['users', 'list']
 * users.list(params)   → ['users', 'list', params]
 * users.infinite(p)    → ['users', 'infinite', p]
 * users.detail(id)     → ['users', 'detail', id]
 */
export function createQueryKeys<const TScope extends string>(scope: TScope) {
  return {
    all: [scope] as const,
    lists: () => [scope, 'list'] as const,
    list: <TParams>(params: TParams) => [scope, 'list', params] as const,
    infinites: () => [scope, 'infinite'] as const,
    infinite: <TParams>(params: TParams) => [scope, 'infinite', params] as const,
    details: () => [scope, 'detail'] as const,
    detail: (id: ID) => [scope, 'detail', id] as const,
    /** Escape hatch for custom sub-keys: keys.custom('stats', year). */
    custom: <const TParts extends readonly unknown[]>(...parts: TParts) =>
      [scope, ...parts] as const,
  }
}

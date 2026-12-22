import type { StoreApi, UseBoundStore } from 'zustand'

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never

/**
 * Adds auto-generated atomic selectors: `useUiStore.use.sidebarCollapsed()`.
 * Atomic selectors re-render only when that slice changes.
 */
export function createSelectors<S extends UseBoundStore<StoreApi<object>>>(_store: S) {
  const store = _store as WithSelectors<typeof _store>
  const use: Record<string, () => unknown> = {}
  for (const key of Object.keys(store.getState())) {
    use[key] = () => store((state) => state[key as keyof typeof state])
  }
  store.use = use as WithSelectors<typeof _store>['use']
  return store
}

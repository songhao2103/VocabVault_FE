import type { ComponentType } from 'react'

/**
 * Code-split a page by its named export.
 * @example lazy: lazyPage(() => import('./pages/users-list-page'), 'UsersListPage')
 */
export function lazyPage<
  TModule extends Record<TKey, ComponentType>,
  TKey extends keyof TModule & string,
>(loader: () => Promise<TModule>, exportName: TKey) {
  return async () => {
    const module = await loader()
    return { Component: module[exportName] }
  }
}

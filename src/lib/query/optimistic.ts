import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query'
import type { PagedResult } from '@/services/types/api.types'

type Snapshot = [QueryKey, unknown][]

/**
 * Optimistically patches an entity inside every cached paged list (and
 * infinite list) under `keyPrefix`. Returns a rollback function.
 *
 * Use in `onMutate`, call the rollback in `onError`, and invalidate in `onSettled`.
 */
export async function patchEntityInLists<TEntity>(
  queryClient: QueryClient,
  keyPrefix: QueryKey,
  match: (entity: TEntity) => boolean,
  patch: (entity: TEntity) => TEntity,
): Promise<() => void> {
  await queryClient.cancelQueries({ queryKey: keyPrefix })
  const snapshot: Snapshot = queryClient.getQueriesData({ queryKey: keyPrefix })

  const patchPage = (page: PagedResult<TEntity>): PagedResult<TEntity> => ({
    ...page,
    items: page.items.map((item) => (match(item) ? patch(item) : item)),
  })

  queryClient.setQueriesData<PagedResult<TEntity> | InfiniteData<PagedResult<TEntity>>>(
    { queryKey: keyPrefix },
    (old) => {
      if (!old) return old
      if ('pages' in old) return { ...old, pages: old.pages.map(patchPage) }
      if ('items' in old) return patchPage(old)
      return old
    },
  )

  return () => snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data))
}

/** Optimistically removes entities from cached paged lists. Returns a rollback function. */
export async function removeEntitiesFromLists<TEntity>(
  queryClient: QueryClient,
  keyPrefix: QueryKey,
  match: (entity: TEntity) => boolean,
): Promise<() => void> {
  await queryClient.cancelQueries({ queryKey: keyPrefix })
  const snapshot: Snapshot = queryClient.getQueriesData({ queryKey: keyPrefix })

  queryClient.setQueriesData<PagedResult<TEntity>>({ queryKey: keyPrefix }, (old) => {
    if (!old || !('items' in old)) return old
    const items = old.items.filter((item) => !match(item))
    const removed = old.items.length - items.length
    return { ...old, items, totalCount: Math.max(0, old.totalCount - removed) }
  })

  return () => snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data))
}

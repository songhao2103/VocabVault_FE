import type { InfiniteData } from '@tanstack/react-query'
import type { PagedResult } from '@/services/types/api.types'

/** `getNextPageParam` for page-numbered APIs returning `PagedResult`. */
export function getNextPage<T>(lastPage: PagedResult<T>): number | undefined {
  return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined
}

/** Flattens infinite pages into one array. */
export function flattenPages<T>(data: InfiniteData<PagedResult<T>> | undefined): T[] {
  return data?.pages.flatMap((page) => page.items) ?? []
}

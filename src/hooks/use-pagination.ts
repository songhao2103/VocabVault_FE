import { useCallback, useMemo, useState } from 'react'
import { DEFAULT_PAGE_SIZE } from '@/constants/app'

export const ELLIPSIS = 'ellipsis' as const
export type PageItem = number | typeof ELLIPSIS

/** Pure: page numbers with ellipses, e.g. [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]. */
export function getPageItems(page: number, totalPages: number, siblings = 1): PageItem[] {
  const total = Math.max(1, totalPages)
  const totalSlots = siblings * 2 + 5
  if (total <= totalSlots) return Array.from({ length: total }, (_, i) => i + 1)

  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const showLeftEllipsis = left > 2
  const showRightEllipsis = right < total - 1

  if (!showLeftEllipsis) {
    const count = 3 + siblings * 2
    return [...Array.from({ length: count }, (_, i) => i + 1), ELLIPSIS, total]
  }
  if (!showRightEllipsis) {
    const count = 3 + siblings * 2
    return [1, ELLIPSIS, ...Array.from({ length: count }, (_, i) => total - count + i + 1)]
  }
  return [
    1,
    ELLIPSIS,
    ...Array.from({ length: right - left + 1 }, (_, i) => left + i),
    ELLIPSIS,
    total,
  ]
}

export interface UsePaginationOptions {
  initialPage?: number
  initialPageSize?: number
  totalCount?: number
}

/** Local pagination state (1-based). For URL-synced tables use `useQueryParams`. */
export function usePagination({
  initialPage = 1,
  initialPageSize = DEFAULT_PAGE_SIZE,
  totalCount = 0,
}: UsePaginationOptions = {}) {
  const [page, setPageState] = useState(initialPage)
  const [pageSize, setPageSizeState] = useState(initialPageSize)
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const currentPage = Math.min(page, totalPages)

  const setPage = useCallback((next: number) => setPageState(Math.max(1, next)), [])
  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size)
    setPageState(1)
  }, [])

  return useMemo(
    () => ({
      page: currentPage,
      pageSize,
      totalPages,
      setPage,
      setPageSize,
      nextPage: () => setPage(Math.min(currentPage + 1, totalPages)),
      previousPage: () => setPage(currentPage - 1),
      canNextPage: currentPage < totalPages,
      canPreviousPage: currentPage > 1,
      /** Zero-based offset for `skip`/`offset` style APIs. */
      offset: (currentPage - 1) * pageSize,
      items: getPageItems(currentPage, totalPages),
    }),
    [currentPage, pageSize, totalPages, setPage, setPageSize],
  )
}

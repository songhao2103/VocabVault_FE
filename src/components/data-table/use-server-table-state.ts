import type {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
  Updater,
} from '@tanstack/react-table'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { DEFAULT_PAGE_SIZE } from '@/constants/app'
import type { ListParams } from '@/services/types/api.types'
import type { SortItem } from '@/types/common'

const EMPTY_SORTING: SortingState = []

const resolve = <T>(updater: Updater<T>, previous: T): T =>
  typeof updater === 'function' ? (updater as (old: T) => T)(previous) : updater

export interface ServerTableState {
  pagination: PaginationState
  sorting: SortingState
  columnFilters: ColumnFiltersState
  globalFilter: string
}

export interface UseServerTableStateOptions {
  defaultPageSize?: number
  defaultSorting?: SortingState
  /** Keep state in the URL (shareable, survives reload, back/forward). Default true. */
  syncWithUrl?: boolean
  /** Prefix for URL keys when a page hosts several tables. */
  urlPrefix?: string
}

// ---- URL (de)serialization: ?page=2&size=20&q=abc&sort=name.asc,email.desc&f.status=a,b
function parseSorting(raw: string | null): SortingState | null {
  if (!raw) return null
  return raw
    .split(',')
    .map((part) => {
      const [id, dir] = part.split('.')
      return id ? { id, desc: dir === 'desc' } : null
    })
    .filter((item): item is { id: string; desc: boolean } => item !== null)
}

function serializeSorting(sorting: SortingState): string {
  return sorting.map((s) => `${s.id}.${s.desc ? 'desc' : 'asc'}`).join(',')
}

/** Converts TanStack state into the API-agnostic `ListParams`. */
export function toListParams(state: ServerTableState): ListParams {
  const sort: SortItem[] = state.sorting.map((s) => ({
    field: s.id,
    direction: s.desc ? 'desc' : 'asc',
  }))
  const filters: Record<string, unknown> = {}
  state.columnFilters.forEach((filter) => {
    filters[filter.id] = filter.value
  })
  return {
    page: state.pagination.pageIndex + 1,
    pageSize: state.pagination.pageSize,
    search: state.globalFilter || undefined,
    sort: sort.length > 0 ? sort : undefined,
    filters,
  }
}

/**
 * State holder for server-side tables. Feed `state` + handlers to
 * `useDataTable({ mode: 'server' })`, and `listParams` to your query hook.
 * Any filter/search/sort change resets to the first page.
 */
export function useServerTableState({
  defaultPageSize = DEFAULT_PAGE_SIZE,
  defaultSorting = EMPTY_SORTING,
  syncWithUrl = true,
  urlPrefix = '',
}: UseServerTableStateOptions = {}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [localState, setLocalState] = useState<ServerTableState>({
    pagination: { pageIndex: 0, pageSize: defaultPageSize },
    sorting: defaultSorting,
    columnFilters: [],
    globalFilter: '',
  })

  const key = useCallback((name: string) => `${urlPrefix}${name}`, [urlPrefix])

  const urlState = useMemo<ServerTableState>(() => {
    const page = Number(searchParams.get(key('page')))
    const size = Number(searchParams.get(key('size')))
    const columnFilters: ColumnFiltersState = []
    searchParams.forEach((value, name) => {
      const filterPrefix = key('f.')
      if (name.startsWith(filterPrefix) && value) {
        columnFilters.push({ id: name.slice(filterPrefix.length), value: value.split(',') })
      }
    })
    return {
      pagination: {
        pageIndex: Number.isInteger(page) && page > 0 ? page - 1 : 0,
        pageSize: Number.isInteger(size) && size > 0 ? size : defaultPageSize,
      },
      sorting: parseSorting(searchParams.get(key('sort'))) ?? defaultSorting,
      columnFilters,
      globalFilter: searchParams.get(key('q')) ?? '',
    }
  }, [searchParams, key, defaultPageSize, defaultSorting])

  const state = syncWithUrl ? urlState : localState

  const commit = useCallback(
    (next: ServerTableState) => {
      if (!syncWithUrl) {
        setLocalState(next)
        return
      }
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous)
          const set = (name: string, value: string | null) =>
            value ? params.set(key(name), value) : params.delete(key(name))
          set('page', next.pagination.pageIndex > 0 ? String(next.pagination.pageIndex + 1) : null)
          set(
            'size',
            next.pagination.pageSize !== defaultPageSize ? String(next.pagination.pageSize) : null,
          )
          set('q', next.globalFilter || null)
          const sort = serializeSorting(next.sorting)
          set('sort', sort && sort !== serializeSorting(defaultSorting) ? sort : null)
          Array.from(params.keys())
            .filter((name) => name.startsWith(key('f.')))
            .forEach((name) => params.delete(name))
          next.columnFilters.forEach((filter) => {
            const value = Array.isArray(filter.value)
              ? filter.value.join(',')
              : String(filter.value ?? '')
            if (value) params.set(key(`f.${filter.id}`), value)
          })
          return params
        },
        { replace: true },
      )
    },
    [syncWithUrl, setSearchParams, key, defaultPageSize, defaultSorting],
  )

  const firstPage = (pagination: PaginationState) => ({ ...pagination, pageIndex: 0 })

  const onPaginationChange: OnChangeFn<PaginationState> = (updater) =>
    commit({ ...state, pagination: resolve(updater, state.pagination) })
  const onSortingChange: OnChangeFn<SortingState> = (updater) =>
    commit({
      ...state,
      sorting: resolve(updater, state.sorting),
      pagination: firstPage(state.pagination),
    })
  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) =>
    commit({
      ...state,
      columnFilters: resolve(updater, state.columnFilters),
      pagination: firstPage(state.pagination),
    })
  const onGlobalFilterChange: OnChangeFn<string> = (updater) =>
    commit({
      ...state,
      globalFilter: resolve(updater, state.globalFilter),
      pagination: firstPage(state.pagination),
    })

  const listParams = useMemo(() => toListParams(state), [state])

  return {
    state,
    listParams,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    reset: () =>
      commit({
        pagination: { pageIndex: 0, pageSize: defaultPageSize },
        sorting: defaultSorting,
        columnFilters: [],
        globalFilter: '',
      }),
  }
}

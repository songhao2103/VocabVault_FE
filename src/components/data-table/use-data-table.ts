import {
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnSizingState,
  type ExpandedState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type TableMeta,
  type VisibilityState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { DEFAULT_PAGE_SIZE } from '@/constants/app'
import { accentInsensitiveGlobalFilter, inArray } from './filter-fns'
import type { DataTableColumnDef, DataTableMode } from './types'

/** Data state that can be controlled from outside (server mode / URL sync). */
export interface DataTableControlledState {
  pagination?: PaginationState
  sorting?: SortingState
  columnFilters?: ColumnFiltersState
  globalFilter?: string
  rowSelection?: RowSelectionState
}

export interface DataTableStateHandlers {
  onPaginationChange?: OnChangeFn<PaginationState>
  onSortingChange?: OnChangeFn<SortingState>
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>
  onGlobalFilterChange?: OnChangeFn<string>
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
}

export interface UseDataTableOptions<TData> extends DataTableStateHandlers {
  data: TData[]
  columns: DataTableColumnDef<TData>[]
  mode?: DataTableMode
  /** Server mode: total rows on the server (drives page count). */
  rowCount?: number
  /** Stable row id. Required for selection that survives paging/refetch. */
  getRowId?: (row: TData, index: number) => string
  state?: DataTableControlledState

  enableRowSelection?: boolean | ((row: Row<TData>) => boolean)
  enableMultiSort?: boolean
  enableColumnResizing?: boolean
  /** Enables expansion; return true for rows that have detail content. */
  getRowCanExpand?: (row: Row<TData>) => boolean
  /** Client mode: disable pagination to render all rows. */
  enablePagination?: boolean

  initialPageSize?: number
  initialSorting?: SortingState
  initialColumnVisibility?: VisibilityState
  initialColumnOrder?: ColumnOrderState
  meta?: TableMeta<TData>
}

/**
 * TABLE ENGINE: wraps TanStack Table with project defaults. Pure state: no UI.
 * UI state (visibility, order, sizing, expansion) is internal; data state
 * (paging, sorting, filters, search, selection) can be controlled.
 */
export function useDataTable<TData>({
  data,
  columns,
  mode = 'client',
  rowCount,
  getRowId,
  state = {},
  onPaginationChange,
  onSortingChange,
  onColumnFiltersChange,
  onGlobalFilterChange,
  onRowSelectionChange,
  enableRowSelection = false,
  enableMultiSort = true,
  enableColumnResizing = true,
  getRowCanExpand,
  enablePagination = true,
  initialPageSize = DEFAULT_PAGE_SIZE,
  initialSorting = [],
  initialColumnVisibility = {},
  initialColumnOrder = [],
  meta,
}: UseDataTableOptions<TData>) {
  const isServer = mode === 'server'

  // Internal fallbacks used when a piece of state is not controlled.
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialColumnVisibility)
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(initialColumnOrder)
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable functions by design.
  return useReactTable<TData>({
    data,
    columns,
    getRowId,
    meta,
    filterFns: { inArray },
    globalFilterFn: accentInsensitiveGlobalFilter,
    state: {
      pagination: state.pagination ?? pagination,
      sorting: state.sorting ?? sorting,
      columnFilters: state.columnFilters ?? columnFilters,
      globalFilter: state.globalFilter ?? globalFilter,
      rowSelection: state.rowSelection ?? rowSelection,
      // The selection column only exists when selection is enabled.
      columnVisibility: enableRowSelection
        ? columnVisibility
        : { ...columnVisibility, select: false },
      columnOrder,
      columnSizing,
      expanded,
    },
    onPaginationChange: onPaginationChange ?? setPagination,
    onSortingChange: onSortingChange ?? setSorting,
    onColumnFiltersChange: onColumnFiltersChange ?? setColumnFilters,
    onGlobalFilterChange: onGlobalFilterChange ?? setGlobalFilter,
    onRowSelectionChange: onRowSelectionChange ?? setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    onExpandedChange: setExpanded,

    enableRowSelection,
    enableMultiSort,
    isMultiSortEvent: (event) => (event as MouseEvent).shiftKey,
    enableColumnResizing,
    columnResizeMode: 'onChange',
    getRowCanExpand,

    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    // Server mode: data arrives already sorted/filtered/paged.
    manualPagination: isServer,
    manualSorting: isServer,
    manualFiltering: isServer,
    rowCount: isServer ? rowCount : undefined,
    autoResetPageIndex: !isServer,
    ...(isServer
      ? {}
      : {
          getSortedRowModel: getSortedRowModel(),
          getFilteredRowModel: getFilteredRowModel(),
          getFacetedRowModel: getFacetedRowModel(),
          getFacetedUniqueValues: getFacetedUniqueValues(),
          ...(enablePagination ? { getPaginationRowModel: getPaginationRowModel() } : {}),
        }),
  })
}

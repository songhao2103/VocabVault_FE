import type { Table } from '@tanstack/react-table'
import { Download, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AppButton } from '@/components/common/app-button'
import { AppInput } from '@/components/common/app-input'
import { appToast } from '@/components/common/app-toast'
import { SEARCH_DEBOUNCE_MS } from '@/constants/app'
import { useDebouncedCallback } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'
import { DataTableFacetedFilter } from './data-table-faceted-filter'
import { DataTableViewOptions } from './data-table-view-options'
import { exportTableToExcel } from './export'
import type { DataTableFacetedFilterConfig } from './types'

export interface DataTableToolbarProps<TData> {
  table: Table<TData>
  /** Set to false to hide the global search box. */
  searchable?: boolean
  searchPlaceholder?: string
  filters?: readonly DataTableFacetedFilterConfig[]
  /** Rendered when at least one row is selected. */
  bulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode
  /** Right-aligned extra actions (e.g. "Thêm mới"). */
  actions?: ReactNode
  /** Extra filter controls on the left (custom filters). */
  children?: ReactNode
  /** Enable Excel export. Pass `onExport` to use a backend export instead. */
  exportOptions?: { fileName: string; onExport?: () => Promise<void> | void }
  showViewOptions?: boolean
  className?: string
}

export function DataTableToolbar<TData>({
  table,
  searchable = true,
  searchPlaceholder = 'Tìm kiếm...',
  filters = [],
  bulkActions,
  actions,
  children,
  exportOptions,
  showViewOptions = true,
  className,
}: DataTableToolbarProps<TData>) {
  const globalFilter = String(table.getState().globalFilter ?? '')
  // Local value for instant typing; table state is updated debounced.
  const [search, setSearch] = useState(globalFilter)
  const [lastExternal, setLastExternal] = useState(globalFilter)
  const [exporting, setExporting] = useState(false)
  if (globalFilter !== lastExternal) {
    // Sync when the filter changes from outside (URL, reset).
    setLastExternal(globalFilter)
    setSearch(globalFilter)
  }
  const pushSearch = useDebouncedCallback(
    (value: string) => table.setGlobalFilter(value),
    SEARCH_DEBOUNCE_MS,
  )

  const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original)
  const isFiltered = table.getState().columnFilters.length > 0 || globalFilter !== ''

  const handleExport = async () => {
    if (!exportOptions) return
    setExporting(true)
    try {
      if (exportOptions.onExport) await exportOptions.onExport()
      else await exportTableToExcel(table, { fileName: exportOptions.fileName })
    } catch (error) {
      appToast.error(error)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {searchable && (
          <AppInput
            aria-label="Tìm kiếm"
            placeholder={searchPlaceholder}
            startAdornment={<Search />}
            containerClassName="w-full sm:w-64"
            className="h-8"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              pushSearch.run(event.target.value)
            }}
            onKeyDown={(event) => event.key === 'Enter' && pushSearch.flush()}
            onClear={() => {
              setSearch('')
              pushSearch.cancel()
              table.setGlobalFilter('')
            }}
          />
        )}
        {filters.map((filter) => {
          const column = table.getColumn(filter.columnId)
          return column ? (
            <DataTableFacetedFilter
              key={filter.columnId}
              column={column}
              title={filter.title}
              options={filter.options}
            />
          ) : null
        })}
        {children}
        {isFiltered && (
          <AppButton
            variant="ghost"
            size="sm"
            rightIcon={<X />}
            onClick={() => {
              table.resetColumnFilters()
              setSearch('')
              table.setGlobalFilter('')
            }}
          >
            Đặt lại
          </AppButton>
        )}
        <div className="ml-auto flex items-center gap-2">
          {exportOptions && (
            <AppButton
              variant="outline"
              size="sm"
              leftIcon={<Download />}
              loading={exporting}
              onClick={handleExport}
            >
              Xuất Excel
            </AppButton>
          )}
          {showViewOptions && <DataTableViewOptions table={table} />}
          {actions}
        </div>
      </div>
      {bulkActions && selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted/60 px-3 py-2 text-sm">
          <span className="font-medium">Đã chọn {selectedRows.length}</span>
          <div className="flex flex-wrap items-center gap-2">
            {bulkActions(selectedRows, () => table.resetRowSelection())}
          </div>
          <AppButton
            variant="ghost"
            size="xs"
            className="ml-auto"
            onClick={() => table.resetRowSelection()}
          >
            Bỏ chọn
          </AppButton>
        </div>
      )}
    </div>
  )
}

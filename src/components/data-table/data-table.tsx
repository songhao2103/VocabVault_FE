import { flexRender, type Row, type Table as TanstackTable } from '@tanstack/react-table'
import { Fragment, type ReactNode } from 'react'
import { AppEmptyState } from '@/components/common/app-empty-state'
import { AppErrorState } from '@/components/common/app-error-state'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DataTablePagination } from './data-table-pagination'

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' } as const

export interface DataTableProps<TData> {
  table: TanstackTable<TData>
  /** First load: renders skeleton rows. */
  loading?: boolean
  /** Background refetch: dims rows, keeps data visible. */
  fetching?: boolean
  error?: unknown
  onRetry?: () => void
  /** Custom empty state (defaults to a generic one, filter-aware). */
  emptyState?: ReactNode
  /** Custom toolbar (usually `<DataTableToolbar />`). */
  toolbar?: ReactNode
  /** Row expansion content. */
  renderSubComponent?: (row: Row<TData>) => ReactNode
  onRowClick?: (row: Row<TData>) => void
  /** Sticky header with a scrollable body; set the max height of the scroll area. */
  stickyHeader?: boolean
  maxHeight?: string
  /** Show pagination footer (default true). Pass a node to customize. */
  pagination?: boolean | ReactNode
  className?: string
}

/**
 * TABLE UI. Renders any `useDataTable` instance: client or server mode.
 *
 * @example
 * const table = useDataTable({ data, columns })
 * <DataTable table={table} toolbar={<DataTableToolbar table={table} />} />
 */
export function DataTable<TData>({
  table,
  loading,
  fetching,
  error,
  onRetry,
  emptyState,
  toolbar,
  renderSubComponent,
  onRowClick,
  stickyHeader = true,
  maxHeight = '70vh',
  pagination = true,
  className,
}: DataTableProps<TData>) {
  const rows = table.getRowModel().rows
  const columnCount = table.getVisibleLeafColumns().length
  const isFiltered =
    table.getState().columnFilters.length > 0 || Boolean(table.getState().globalFilter)
  const resizing = table.options.enableColumnResizing

  const renderBody = () => {
    if (loading) {
      return Array.from(
        { length: Math.min(table.getState().pagination.pageSize, 8) },
        (_, index) => (
          <TableRow key={`skeleton-${index}`}>
            {Array.from({ length: columnCount }, (_, col) => (
              <TableCell key={col}>
                <Skeleton className="h-5 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ),
      )
    }
    if (error) {
      return (
        <TableRow>
          <TableCell colSpan={columnCount}>
            <AppErrorState error={error} onRetry={onRetry} />
          </TableCell>
        </TableRow>
      )
    }
    if (rows.length === 0) {
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount}>
            {emptyState ?? (
              <AppEmptyState
                title={isFiltered ? 'Không tìm thấy kết quả' : 'Chưa có dữ liệu'}
                description={isFiltered ? 'Thử thay đổi từ khoá hoặc bộ lọc.' : undefined}
              />
            )}
          </TableCell>
        </TableRow>
      )
    }
    return rows.map((row) => (
      <Fragment key={row.id}>
        <TableRow
          data-state={row.getIsSelected() ? 'selected' : undefined}
          onClick={onRowClick ? () => onRowClick(row) : undefined}
          className={cn(onRowClick && 'cursor-pointer')}
        >
          {row.getVisibleCells().map((cell) => {
            const meta = cell.column.columnDef.meta
            return (
              <TableCell
                key={cell.id}
                style={resizing ? { width: cell.column.getSize() } : undefined}
                className={cn(
                  ALIGN[meta?.align ?? 'left'],
                  resizing && 'truncate',
                  meta?.className,
                )}
                // Interactive cells (checkbox, menus) must not trigger row click.
                onClick={
                  cell.column.id === 'select' ||
                  cell.column.id === 'actions' ||
                  cell.column.id === 'expand'
                    ? (e) => e.stopPropagation()
                    : undefined
                }
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            )
          })}
        </TableRow>
        {row.getIsExpanded() && renderSubComponent && (
          <TableRow className="bg-muted/30 hover:bg-muted/30">
            <TableCell colSpan={columnCount} className="p-4 whitespace-normal">
              {renderSubComponent(row)}
            </TableCell>
          </TableRow>
        )}
      </Fragment>
    ))
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      {toolbar}
      <div className="relative overflow-hidden rounded-md border">
        {fetching && !loading && (
          <div
            className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-primary/20"
            role="progressbar"
            aria-label="Đang tải"
          >
            <div className="h-full w-1/3 animate-[table-progress_1s_ease-in-out_infinite] bg-primary" />
          </div>
        )}
        <Table
          containerClassName={cn(stickyHeader && 'overflow-auto')}
          containerStyle={stickyHeader ? { maxHeight } : undefined}
          className={cn(resizing && 'table-fixed')}
          style={resizing ? { width: table.getTotalSize(), minWidth: '100%' } : undefined}
          aria-busy={loading || fetching || undefined}
        >
          <TableHeader className={cn(stickyHeader && 'sticky top-0 z-10 bg-muted')}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/50 hover:bg-muted/50">
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      style={resizing ? { width: header.getSize() } : undefined}
                      className={cn(
                        'group/th relative',
                        ALIGN[meta?.align ?? 'left'],
                        meta?.headerClassName,
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {resizing && header.column.getCanResize() && (
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          aria-label="Thay đổi độ rộng cột"
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          onDoubleClick={() => header.column.resetSize()}
                          className={cn(
                            'absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none select-none',
                            'group-hover/th:bg-border hover:bg-primary/50',
                            header.column.getIsResizing() && 'bg-primary',
                          )}
                        />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={cn(fetching && !loading && 'opacity-60 transition-opacity')}>
            {renderBody()}
          </TableBody>
        </Table>
      </div>
      {pagination === true ? <DataTablePagination table={table} /> : pagination || null}
    </div>
  )
}

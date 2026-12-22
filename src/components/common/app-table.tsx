import type { Key, ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export interface AppTableColumn<TRow> {
  key: string
  header: ReactNode
  /** Defaults to `row[key]`. */
  cell?: (row: TRow, index: number) => ReactNode
  align?: 'left' | 'center' | 'right'
  className?: string
}

export interface AppTableProps<TRow> {
  columns: readonly AppTableColumn<TRow>[]
  data: readonly TRow[]
  rowKey: (row: TRow, index: number) => Key
  emptyText?: ReactNode
  onRowClick?: (row: TRow) => void
  className?: string
}

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' } as const

/**
 * Lightweight presentational table for small, static lists (details, summaries).
 * For sorting/paging/selection use `DataTable`.
 */
export function AppTable<TRow>({
  columns,
  data,
  rowKey,
  emptyText = 'Không có dữ liệu',
  onRowClick,
  className,
}: AppTableProps<TRow>) {
  return (
    <div className={cn('overflow-hidden rounded-md border', className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={cn(ALIGN[column.align ?? 'left'], column.className)}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-20 text-center text-muted-foreground"
              >
                {emptyText}
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, index) => (
              <TableRow
                key={rowKey(row, index)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(onRowClick && 'cursor-pointer')}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn(ALIGN[column.align ?? 'left'], column.className)}
                  >
                    {column.cell
                      ? column.cell(row, index)
                      : String((row as Record<string, unknown>)[column.key] ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

import type { Column } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface DataTableColumnHeaderProps<TData, TValue> {
  column: Column<TData, TValue>
  title?: ReactNode
  className?: string
}

/**
 * Sortable header. Click toggles asc → desc → none; Shift+click adds a
 * secondary sort (multi-column sorting).
 */
export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const label = title ?? column.columnDef.meta?.label ?? column.id
  if (!column.getCanSort()) return <div className={className}>{label}</div>

  const sorted = column.getIsSorted()
  const sortIndex = column.getSortIndex()
  const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      title="Nhấn để sắp xếp, Shift+nhấn để sắp xếp nhiều cột"
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
      className={cn(
        '-mx-2 inline-flex h-8 items-center gap-1 rounded-md px-2 select-none hover:text-foreground',
        sorted && 'text-foreground',
        className,
      )}
    >
      {label}
      <Icon className={cn('size-3.5', !sorted && 'opacity-40')} />
      {sorted && sortIndex > 0 && (
        <span className="text-[10px] text-muted-foreground">{sortIndex + 1}</span>
      )}
    </button>
  )
}

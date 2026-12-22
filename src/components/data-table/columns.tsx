import type { CellContext, Row } from '@tanstack/react-table'
import { ChevronRight, MoreHorizontal } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { AppCheckbox } from '@/components/common/app-checkbox'
import { AppDropdown, type AppDropdownItem } from '@/components/common/app-dropdown'
import { cn } from '@/lib/utils'
import type { DataTableColumnDef } from './types'

/** Checkbox column (page-level "select all" in the header). */
export function createSelectColumn<TData>(): DataTableColumnDef<TData> {
  return {
    id: 'select',
    size: 40,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    meta: { excludeFromExport: true },
    header: ({ table }) => (
      <AppCheckbox
        aria-label="Chọn tất cả"
        checked={
          table.getIsAllPageRowsSelected()
            ? true
            : table.getIsSomePageRowsSelected()
              ? 'indeterminate'
              : false
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
      />
    ),
    cell: ({ row }) => (
      <AppCheckbox
        aria-label="Chọn dòng"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(value) => row.toggleSelected(value)}
      />
    ),
  }
}

/** Chevron column toggling row expansion (pair with `renderSubComponent`). */
export function createExpandColumn<TData>(): DataTableColumnDef<TData> {
  return {
    id: 'expand',
    size: 40,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    meta: { excludeFromExport: true },
    header: () => null,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <AppButton
          variant="ghost"
          size="icon-xs"
          aria-label={row.getIsExpanded() ? 'Thu gọn' : 'Mở rộng'}
          aria-expanded={row.getIsExpanded()}
          onClick={row.getToggleExpandedHandler()}
        >
          <ChevronRight
            className={cn('transition-transform', row.getIsExpanded() && 'rotate-90')}
          />
        </AppButton>
      ) : null,
  }
}

/**
 * Row actions menu. Return items per row so permissions/state can hide them.
 * @example createActionsColumn<User>((row) => [{ key: 'edit', label: 'Sửa', onSelect: () => edit(row.original) }])
 */
export function createActionsColumn<TData>(
  getActions: (row: Row<TData>) => AppDropdownItem[],
): DataTableColumnDef<TData> {
  return {
    id: 'actions',
    size: 56,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    meta: { excludeFromExport: true, align: 'right' },
    header: () => <span className="sr-only">Thao tác</span>,
    cell: ({ row }: CellContext<TData, unknown>) => {
      const items = getActions(row).filter((item) => !item.hidden)
      if (items.length === 0) return null
      return (
        <AppDropdown
          items={items}
          trigger={
            <AppButton variant="ghost" size="icon-sm" aria-label="Thao tác">
              <MoreHorizontal />
            </AppButton>
          }
        />
      )
    },
  }
}

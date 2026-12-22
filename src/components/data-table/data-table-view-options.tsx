import type { Table } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, RotateCcw, Settings2 } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { AppCheckbox } from '@/components/common/app-checkbox'
import { AppPopover } from '@/components/common/app-popover'

/** Column visibility + ordering (move up/down) + reset. No drag & drop dependency. */
export function DataTableViewOptions<TData>({ table }: { table: Table<TData> }) {
  // getAllLeafColumns() is already ordered by the current columnOrder.
  const allColumns = table.getAllLeafColumns()
  const configurable = allColumns.filter((column) => column.getCanHide())

  /** Swap with the neighbouring *configurable* column, keeping fixed columns in place. */
  const move = (index: number, delta: -1 | 1) => {
    const source = configurable[index]
    const target = configurable[index + delta]
    if (!source || !target) return
    const order = allColumns.map((column) => column.id)
    const a = order.indexOf(source.id)
    const b = order.indexOf(target.id)
    order[a] = target.id
    order[b] = source.id
    table.setColumnOrder(order)
  }

  return (
    <AppPopover
      align="end"
      className="w-64 p-2"
      trigger={
        <AppButton variant="outline" size="sm" leftIcon={<Settings2 />}>
          Cột
        </AppButton>
      }
    >
      <div className="flex items-center justify-between px-2 py-1">
        <p className="text-sm font-medium">Hiển thị cột</p>
        <AppButton
          variant="ghost"
          size="icon-xs"
          aria-label="Khôi phục mặc định"
          onClick={() => {
            table.resetColumnVisibility()
            table.resetColumnOrder()
            table.resetColumnSizing()
          }}
        >
          <RotateCcw />
        </AppButton>
      </div>
      <ul className="grid gap-0.5">
        {configurable.map((column, index) => (
          <li
            key={column.id}
            className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-accent"
          >
            <AppCheckbox
              className="flex-1"
              label={column.columnDef.meta?.label ?? column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
            />
            <AppButton
              variant="ghost"
              size="icon-xs"
              aria-label="Lên"
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              <ArrowUp />
            </AppButton>
            <AppButton
              variant="ghost"
              size="icon-xs"
              aria-label="Xuống"
              disabled={index === configurable.length - 1}
              onClick={() => move(index, 1)}
            >
              <ArrowDown />
            </AppButton>
          </li>
        ))}
      </ul>
    </AppPopover>
  )
}

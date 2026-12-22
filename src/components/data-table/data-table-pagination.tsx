import type { Table } from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { AppButton } from '@/components/common/app-button'
import { AppSelect } from '@/components/common/app-select'
import { PAGE_SIZE_OPTIONS } from '@/constants/app'
import { formatNumber } from '@/utils/number'

export interface DataTablePaginationProps<TData> {
  table: Table<TData>
  pageSizeOptions?: readonly number[]
  /** Hide the "x selected" text. */
  hideSelection?: boolean
}

/** Works for both modes: in server mode the counts come from `rowCount`. */
export function DataTablePagination<TData>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  hideSelection,
}: DataTablePaginationProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination
  const total = table.getRowCount()
  const pageCount = Math.max(1, table.getPageCount())
  const from = total === 0 ? 0 : pageIndex * pageSize + 1
  const to = Math.min(total, (pageIndex + 1) * pageSize)
  const selected = Object.keys(table.getState().rowSelection).length

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-3 px-1 sm:flex-row">
      <div className="text-sm text-muted-foreground">
        {!hideSelection && selected > 0 ? (
          <span>Đã chọn {formatNumber(selected)} dòng · </span>
        ) : null}
        Hiển thị {formatNumber(from)}–{formatNumber(to)} / {formatNumber(total)}
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Số dòng</span>
          <AppSelect
            size="sm"
            className="w-20"
            aria-label="Số dòng mỗi trang"
            value={String(pageSize)}
            onValueChange={(value) => table.setPageSize(Number(value))}
            options={pageSizeOptions.map((size) => ({ label: String(size), value: String(size) }))}
          />
        </div>
        <span className="text-sm whitespace-nowrap">
          Trang {pageIndex + 1}/{pageCount}
        </span>
        <div className="flex items-center gap-1">
          <AppButton
            variant="outline"
            size="icon-sm"
            aria-label="Trang đầu"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.firstPage()}
          >
            <ChevronsLeft />
          </AppButton>
          <AppButton
            variant="outline"
            size="icon-sm"
            aria-label="Trang trước"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft />
          </AppButton>
          <AppButton
            variant="outline"
            size="icon-sm"
            aria-label="Trang sau"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight />
          </AppButton>
          <AppButton
            variant="outline"
            size="icon-sm"
            aria-label="Trang cuối"
            disabled={!table.getCanNextPage()}
            onClick={() => table.lastPage()}
          >
            <ChevronsRight />
          </AppButton>
        </div>
      </div>
    </div>
  )
}

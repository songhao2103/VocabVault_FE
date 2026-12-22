import type { Table } from '@tanstack/react-table'
import { exportToExcel, type ExcelCellValue, type ExcelColumn } from '@/utils/excel'

export type ExportScope = 'auto' | 'all' | 'selected' | 'page'

function toCellValue(value: unknown): ExcelCellValue {
  if (value === null || value === undefined) return null
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value instanceof Date
  ) {
    return value
  }
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}

/**
 * Exports visible, exportable columns. `auto` = selected rows if any, else all
 * rows the table holds after filtering/sorting (client mode) or the current
 * page (server mode: use a backend export endpoint for full datasets).
 */
export async function exportTableToExcel<TData>(
  table: Table<TData>,
  {
    fileName,
    scope = 'auto',
    sheetName,
  }: { fileName: string; scope?: ExportScope; sheetName?: string },
) {
  const selected = table.getSelectedRowModel().rows
  const rows =
    scope === 'selected' || (scope === 'auto' && selected.length > 0)
      ? selected
      : scope === 'page'
        ? table.getRowModel().rows
        : table.getPrePaginationRowModel().rows

  const columns: ExcelColumn<(typeof rows)[number]>[] = table
    .getVisibleLeafColumns()
    .filter(
      (column) =>
        !column.columnDef.meta?.excludeFromExport &&
        (column.accessorFn || column.columnDef.meta?.exportValue),
    )
    .map((column) => {
      const meta = column.columnDef.meta
      return {
        header: meta?.label ?? column.id,
        width: Math.max(12, Math.round(column.getSize() / 8)),
        accessor: (row) =>
          meta?.exportValue ? meta.exportValue(row.original) : toCellValue(row.getValue(column.id)),
      }
    })

  await exportToExcel({ fileName, sheetName, columns, rows })
}

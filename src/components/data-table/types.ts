import type { ColumnDef, FilterFn, RowData } from '@tanstack/react-table'
import type { ExcelCellValue } from '@/utils/excel'
import type { Option } from '@/types/common'

/**
 * `client`: the table sorts / filters / paginates the data it receives.
 * `server`: the table only renders; state changes are sent to the backend.
 */
export type DataTableMode = 'client' | 'server'

export type EditableCellConfig =
  | { type: 'text'; placeholder?: string }
  | { type: 'number'; min?: number; max?: number; step?: number }
  | { type: 'select'; options: readonly Option[] }

declare module '@tanstack/react-table' {
  // Column metadata understood by DataTable UI, toolbar and Excel export.
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Human label for headers, view options and export. */
    label?: string
    align?: 'left' | 'center' | 'right'
    className?: string
    headerClassName?: string
    /** Enables inline editing with `editableCell` as the cell renderer. */
    editable?: EditableCellConfig
    /** Formats the read-only display of `EditableCell` (e.g. currency). */
    formatValue?: (value: TValue) => string
    /** Value written to Excel (defaults to the cell value). */
    exportValue?: (row: TData) => ExcelCellValue
    /** Exclude from Excel export (e.g. select / actions columns). */
    excludeFromExport?: boolean
  }

  interface TableMeta<TData extends RowData> {
    /** Called by editable cells on commit. Return a promise to show pending state. */
    updateData?: (row: TData, columnId: string, value: unknown) => void | Promise<unknown>
  }

  interface FilterFns {
    /** Row value is one of the selected filter values (faceted filters). */
    inArray: FilterFn<unknown>
  }
}

/**
 * Column definition accepted by DataTable.
 * TanStack's `ColumnDef<TData, TValue>` is invariant in TValue (cell renderer
 * params), so a list of columns with different value types can only be typed
 * with `any` here. This is the single, documented exception to the no-any rule.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumnDef<TData> = ColumnDef<TData, any>

export interface DataTableFacetedFilterConfig {
  columnId: string
  title: string
  options: readonly Option[]
}

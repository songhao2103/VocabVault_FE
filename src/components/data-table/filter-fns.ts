import type { FilterFn, Row } from '@tanstack/react-table'
import { matchesSearch } from '@/utils/string'

export const inArray: FilterFn<unknown> = (row, columnId, filterValue: unknown) => {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true
  return filterValue.includes(row.getValue(columnId))
}
inArray.autoRemove = (value: unknown) => !Array.isArray(value) || value.length === 0

/** Accent- and case-insensitive global search over a row's cell value. */
export function accentInsensitiveGlobalFilter<TData>(
  row: Row<TData>,
  columnId: string,
  filterValue: unknown,
) {
  const value = row.getValue<unknown>(columnId)
  if (value === null || value === undefined) return false
  return matchesSearch(String(value), String(filterValue ?? ''))
}

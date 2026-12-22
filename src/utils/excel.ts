import { downloadBlob } from './file'

export interface ExcelColumn<TRow> {
  header: string
  /** Property key or accessor function producing the cell value. */
  accessor: keyof TRow | ((row: TRow) => ExcelCellValue)
  /** Column width in characters. */
  width?: number
  /** Excel number format, e.g. '#,##0' or 'dd/mm/yyyy'. */
  numFmt?: string
}

export type ExcelCellValue = string | number | boolean | Date | null | undefined

export interface ExportExcelOptions<TRow> {
  fileName: string
  sheetName?: string
  columns: readonly ExcelColumn<TRow>[]
  rows: readonly TRow[]
}

function resolveCell<TRow>(row: TRow, accessor: ExcelColumn<TRow>['accessor']): ExcelCellValue {
  if (typeof accessor === 'function') return accessor(row)
  const value: unknown = row[accessor]
  if (
    value === null ||
    value === undefined ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value instanceof Date
  ) {
    return value
  }
  return String(value)
}

/** Pure: maps rows to a 2D matrix (header + body). Easy to unit test. */
export function buildSheetMatrix<TRow>(
  columns: readonly ExcelColumn<TRow>[],
  rows: readonly TRow[],
): ExcelCellValue[][] {
  return [
    columns.map((column) => column.header),
    ...rows.map((row) => columns.map((column) => resolveCell(row, column.accessor))),
  ]
}

/**
 * Generates and downloads an .xlsx file. ExcelJS is loaded lazily so it
 * never lands in the main bundle.
 */
export async function exportToExcel<TRow>({
  fileName,
  sheetName = 'Sheet1',
  columns,
  rows,
}: ExportExcelOptions<TRow>): Promise<void> {
  const { Workbook } = await import('exceljs')
  const workbook = new Workbook()
  const sheet = workbook.addWorksheet(sheetName, { views: [{ state: 'frozen', ySplit: 1 }] })

  const [header = [], ...body] = buildSheetMatrix(columns, rows)
  sheet.columns = columns.map((column, index) => ({
    header: String(header[index] ?? ''),
    width: column.width ?? Math.max(12, column.header.length + 4),
    style: column.numFmt ? { numFmt: column.numFmt } : {},
  }))
  body.forEach((values) => sheet.addRow(values.map((value) => value ?? null)))

  const headerRow = sheet.getRow(1)
  headerRow.font = { bold: true }
  headerRow.alignment = { vertical: 'middle' }

  const buffer = await workbook.xlsx.writeBuffer()
  const name = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
  downloadBlob(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    name,
  )
}

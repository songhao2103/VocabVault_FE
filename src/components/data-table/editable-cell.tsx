import type { CellContext } from '@tanstack/react-table'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { AppInput } from '@/components/common/app-input'
import { AppSelect } from '@/components/common/app-select'
import { cn } from '@/lib/utils'

const toDraft = (value: unknown) => (value === null || value === undefined ? '' : String(value))

/**
 * Cell renderer for inline editing. Configure with `meta.editable` and handle
 * commits with `useDataTable({ meta: { updateData } })`. `meta.formatValue`
 * formats the read-only display; `meta.align` is respected.
 * @example { accessorKey: 'price', cell: EditableCell, meta: { editable: { type: 'number', min: 0 }, formatValue: (v) => formatCurrency(Number(v)) } }
 */
export function EditableCell<TData, TValue>({
  getValue,
  row,
  column,
  table,
}: CellContext<TData, TValue>) {
  const meta = column.columnDef.meta
  const config = meta?.editable
  const initial = getValue()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(toDraft(initial))
  const [pending, setPending] = useState(false)

  const isEmpty = initial === null || initial === undefined || initial === ''
  const display = isEmpty ? '—' : meta?.formatValue ? meta.formatValue(initial) : String(initial)
  const update = table.options.meta?.updateData

  if (!config || !update) return <>{display}</>

  const commit = async (raw: string) => {
    setEditing(false)
    const value = config.type === 'number' ? (raw === '' ? null : Number(raw)) : raw
    if (value === initial || (value === '' && isEmpty)) return
    setPending(true)
    try {
      await update(row.original, column.id, value)
    } catch {
      setDraft(toDraft(initial))
    } finally {
      setPending(false)
    }
  }

  if (!editing) {
    const label =
      config.type === 'select'
        ? (config.options.find((o) => String(o.value) === String(initial))?.label ?? display)
        : display
    return (
      <button
        type="button"
        title="Nhấn để sửa"
        onClick={() => {
          setDraft(toDraft(initial))
          setEditing(true)
        }}
        className={cn(
          '-mx-2 flex min-h-8 w-[calc(100%+1rem)] items-center gap-2 rounded-md border border-transparent px-2 hover:border-input',
          meta.align === 'right'
            ? 'justify-end text-right'
            : meta.align === 'center'
              ? 'justify-center'
              : 'text-left',
        )}
      >
        {pending && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
        <span className="truncate">{label}</span>
      </button>
    )
  }

  if (config.type === 'select') {
    return (
      <AppSelect
        size="sm"
        options={config.options}
        value={draft}
        onValueChange={(value) => void commit(value)}
        onBlur={() => setEditing(false)}
      />
    )
  }

  return (
    <AppInput
      autoFocus
      className={cn('h-8', meta.align === 'right' && 'text-right')}
      type={config.type === 'number' ? 'number' : 'text'}
      min={config.type === 'number' ? config.min : undefined}
      max={config.type === 'number' ? config.max : undefined}
      step={config.type === 'number' ? config.step : undefined}
      placeholder={config.type === 'text' ? config.placeholder : undefined}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => void commit(draft)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') void commit(draft)
        if (event.key === 'Escape') setEditing(false)
      }}
    />
  )
}

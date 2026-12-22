import type { Column } from '@tanstack/react-table'
import { Check, PlusCircle } from 'lucide-react'
import { AppBadge } from '@/components/common/app-badge'
import { AppButton } from '@/components/common/app-button'
import { AppPopover } from '@/components/common/app-popover'
import { cn } from '@/lib/utils'
import type { Option } from '@/types/common'

export interface DataTableFacetedFilterProps<TData, TValue> {
  column: Column<TData, TValue>
  title: string
  options: readonly Option[]
}

/**
 * Multi-select column filter. Value is `string[]`.
 * Client mode: use `filterFn: 'inArray'` on the column. Server mode: values go to `ListParams.filters`.
 */
export function DataTableFacetedFilter<TData, TValue>({
  column,
  title,
  options,
}: DataTableFacetedFilterProps<TData, TValue>) {
  const raw = column.getFilterValue()
  const selected = new Set(Array.isArray(raw) ? raw.map(String) : [])
  const facets = column.getFacetedUniqueValues()

  const toggle = (value: string) => {
    const next = new Set(selected)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    column.setFilterValue(next.size > 0 ? Array.from(next) : undefined)
  }

  return (
    <AppPopover
      align="start"
      className="w-56 p-1"
      trigger={
        <AppButton variant="outline" size="sm" leftIcon={<PlusCircle />} className="border-dashed">
          {title}
          {selected.size > 0 && (
            <AppBadge variant="secondary" className="ml-1 rounded-sm px-1">
              {selected.size}
            </AppBadge>
          )}
        </AppButton>
      }
    >
      <ul role="listbox" aria-multiselectable="true" aria-label={title}>
        {options.map((option) => {
          const value = String(option.value)
          const isSelected = selected.has(value)
          const count = facets.get(option.value)
          return (
            <li key={value}>
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => toggle(value)}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                <span
                  className={cn(
                    'flex size-4 items-center justify-center rounded-sm border border-primary',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'opacity-50 [&_svg]:invisible',
                  )}
                >
                  <Check className="size-3" />
                </span>
                <span className="flex-1 text-left">{option.label}</span>
                {count !== undefined && (
                  <span className="text-xs text-muted-foreground">{count}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {selected.size > 0 && (
        <AppButton
          variant="ghost"
          size="sm"
          fullWidth
          className="mt-1"
          onClick={() => column.setFilterValue(undefined)}
        >
          Xoá bộ lọc
        </AppButton>
      )}
    </AppPopover>
  )
}

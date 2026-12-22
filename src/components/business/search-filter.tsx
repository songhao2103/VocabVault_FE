import { Filter, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AppBadge } from '@/components/common/app-badge'
import { AppButton } from '@/components/common/app-button'
import { AppInput } from '@/components/common/app-input'
import { AppPopover } from '@/components/common/app-popover'
import { SEARCH_DEBOUNCE_MS } from '@/constants/app'
import { useDebouncedCallback } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'

export interface SearchFilterProps {
  /** Committed (debounced) search value. */
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  debounceMs?: number
  /** Advanced filter panel content (rendered in a popover). */
  filters?: ReactNode
  /** Number of active advanced filters (badge on the button). */
  activeFilterCount?: number
  onResetFilters?: () => void
  className?: string
}

/**
 * Debounced search box + optional advanced-filter popover, for list pages
 * that do not use DataTableToolbar (cards, kanban, lists).
 */
export function SearchFilter({
  value,
  onSearch,
  placeholder = 'Tìm kiếm...',
  debounceMs = SEARCH_DEBOUNCE_MS,
  filters,
  activeFilterCount = 0,
  onResetFilters,
  className,
}: SearchFilterProps) {
  const [draft, setDraft] = useState(value)
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(value)
  }
  const debounced = useDebouncedCallback(onSearch, debounceMs)

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <AppInput
        aria-label="Tìm kiếm"
        placeholder={placeholder}
        startAdornment={<Search />}
        containerClassName="w-full sm:w-72"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
          debounced.run(event.target.value)
        }}
        onKeyDown={(event) => event.key === 'Enter' && debounced.flush()}
        onClear={() => {
          setDraft('')
          debounced.cancel()
          onSearch('')
        }}
      />
      {filters && (
        <AppPopover
          align="start"
          className="w-80"
          trigger={
            <AppButton variant="outline" leftIcon={<Filter />}>
              Bộ lọc
              {activeFilterCount > 0 && (
                <AppBadge variant="secondary" className="ml-1 px-1.5">
                  {activeFilterCount}
                </AppBadge>
              )}
            </AppButton>
          }
        >
          <div className="grid gap-4">{filters}</div>
        </AppPopover>
      )}
      {onResetFilters && (activeFilterCount > 0 || value) && (
        <AppButton variant="ghost" rightIcon={<X />} onClick={onResetFilters}>
          Đặt lại
        </AppButton>
      )}
    </div>
  )
}

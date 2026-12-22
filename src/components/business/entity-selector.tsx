import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { SEARCH_DEBOUNCE_MS } from '@/constants/app'
import { useDebouncedCallback } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'

export interface EntitySelectorProps<TEntity> {
  /** Items for the current search (already filtered by the backend). */
  items: readonly TEntity[]
  getKey: (entity: TEntity) => string
  getLabel: (entity: TEntity) => string
  renderItem?: (entity: TEntity) => ReactNode
  /** Selected entity (keep the full object so its label shows even if not in `items`). */
  value: TEntity | null | undefined
  onChange: (entity: TEntity | null) => void
  /** Called (debounced) when the search text changes: drive your query with it. */
  onSearchChange: (search: string) => void
  loading?: boolean
  /** Infinite loading support. */
  hasMore?: boolean
  onLoadMore?: () => void
  loadingMore?: boolean
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  invalid?: boolean
  clearable?: boolean
  id?: string
  className?: string
}

/**
 * Async, searchable single-entity picker. Data-source agnostic: wire it to a
 * feature's (infinite) query hook. See `features/users/components/user-selector.tsx`.
 */
export function EntitySelector<TEntity>({
  items,
  getKey,
  getLabel,
  renderItem,
  value,
  onChange,
  onSearchChange,
  loading,
  hasMore,
  onLoadMore,
  loadingMore,
  placeholder = 'Chọn...',
  searchPlaceholder = 'Tìm kiếm...',
  emptyText = 'Không tìm thấy kết quả',
  disabled,
  invalid,
  clearable = true,
  id,
  className,
}: EntitySelectorProps<TEntity>) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedCallback(onSearchChange, SEARCH_DEBOUNCE_MS)
  const selectedKey = value ? getKey(value) : null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn('relative w-full', className)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={invalid || undefined}
            disabled={disabled}
            className={cn('w-full justify-between font-normal', !value && 'text-muted-foreground')}
          >
            <span className="truncate">{value ? getLabel(value) : placeholder}</span>
            <ChevronsUpDown className={cn('opacity-50', clearable && value && 'invisible')} />
          </Button>
        </PopoverTrigger>
        {clearable && value && !disabled && (
          <button
            type="button"
            aria-label="Bỏ chọn"
            onClick={() => onChange(null)}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={search}
            onValueChange={(next) => {
              setSearch(next)
              debouncedSearch.run(next)
            }}
          />
          <CommandList
            onScroll={(event) => {
              const el = event.currentTarget
              if (hasMore && !loadingMore && el.scrollTop + el.clientHeight >= el.scrollHeight - 24)
                onLoadMore?.()
            }}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Đang tải...
              </div>
            ) : (
              <>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>
                  {items.map((entity) => {
                    const key = getKey(entity)
                    return (
                      <CommandItem
                        key={key}
                        value={key}
                        onSelect={() => {
                          onChange(entity)
                          setOpen(false)
                        }}
                      >
                        <Check
                          className={cn(
                            'size-4',
                            key === selectedKey ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        {renderItem ? renderItem(entity) : getLabel(entity)}
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
                {loadingMore && (
                  <div className="flex justify-center py-2 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                  </div>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

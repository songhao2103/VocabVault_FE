import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { getPageItems } from '@/hooks/use-pagination'
import { cn } from '@/lib/utils'
import { AppButton } from './app-button'

export interface AppPaginationProps {
  /** 1-based current page. */
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  siblings?: number
  disabled?: boolean
  className?: string
}

export function AppPagination({
  page,
  totalPages,
  onPageChange,
  siblings = 1,
  disabled,
  className,
}: AppPaginationProps) {
  const items = getPageItems(page, totalPages, siblings)
  return (
    <nav aria-label="Phân trang" className={cn('flex items-center gap-1', className)}>
      <AppButton
        variant="ghost"
        size="icon-sm"
        aria-label="Trang trước"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft />
      </AppButton>
      {items.map((item, index) =>
        item === 'ellipsis' ? (
          <span
            key={`e-${index}`}
            className="flex size-8 items-center justify-center text-muted-foreground"
          >
            <MoreHorizontal className="size-4" />
          </span>
        ) : (
          <AppButton
            key={item}
            size="icon-sm"
            variant={item === page ? 'outline' : 'ghost'}
            aria-current={item === page ? 'page' : undefined}
            disabled={disabled}
            onClick={() => onPageChange(item)}
          >
            {item}
          </AppButton>
        ),
      )}
      <AppButton
        variant="ghost"
        size="icon-sm"
        aria-label="Trang sau"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight />
      </AppButton>
    </nav>
  )
}

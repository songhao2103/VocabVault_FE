import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export function AppSkeleton({ className }: { className?: string }) {
  return <Skeleton className={className} />
}

export function AppSkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('grid gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-4', index === lines - 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}

export function AppSkeletonTable({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Đang tải">
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }, (_, col) => (
            <Skeleton key={col} className="h-6" />
          ))}
        </div>
      ))}
    </div>
  )
}

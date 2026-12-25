import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TopicChipProps {
  active: boolean
  onClick: () => void
  icon?: ReactNode
  title?: string
  children: ReactNode
}

/** Toggle pill, used to filter by topic and to tag a word. */
export function TopicChip({ active, onClick, icon, title, children }: TopicChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={title}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-sm transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'bg-background hover:bg-muted',
      )}
    >
      {icon}
      <span className="truncate">{children}</span>
    </button>
  )
}

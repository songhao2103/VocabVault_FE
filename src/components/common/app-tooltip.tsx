import type { ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export interface AppTooltipProps {
  content: ReactNode
  /** Must be a single focusable element (or a component forwarding props). */
  children: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  /** Render children only, without tooltip (e.g. sidebar expanded). */
  disabled?: boolean
  delayDuration?: number
}

export function AppTooltip({
  content,
  children,
  side = 'top',
  align,
  disabled,
  delayDuration,
}: AppTooltipProps) {
  if (disabled || !content) return <>{children}</>
  return (
    <Tooltip delayDuration={delayDuration}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} align={align}>
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

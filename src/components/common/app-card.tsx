import type { ReactNode } from 'react'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface AppCardProps {
  title?: ReactNode
  description?: ReactNode
  /** Rendered at the top-right of the header. */
  actions?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  className?: string
  contentClassName?: string
}

export function AppCard({
  title,
  description,
  actions,
  footer,
  children,
  className,
  contentClassName,
}: AppCardProps) {
  const hasHeader = Boolean(title || description || actions)
  return (
    <Card className={className}>
      {hasHeader && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
          {actions && <CardAction>{actions}</CardAction>}
        </CardHeader>
      )}
      {children !== undefined && (
        <CardContent className={cn(contentClassName)}>{children}</CardContent>
      )}
      {footer && <CardFooter className="gap-2">{footer}</CardFooter>}
    </Card>
  )
}

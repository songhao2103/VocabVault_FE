import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export function FormLabel({
  htmlFor,
  required,
  invalid,
  className,
  children,
}: {
  htmlFor?: string
  required?: boolean
  invalid?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Label htmlFor={htmlFor} className={cn(invalid && 'text-destructive', className)}>
      {children}
      {required && (
        <span className="text-destructive" aria-hidden>
          *
        </span>
      )}
    </Label>
  )
}

export function FormDescription({
  id,
  className,
  children,
}: {
  id?: string
  className?: string
  children: ReactNode
}) {
  return (
    <p id={id} className={cn('text-xs text-muted-foreground', className)}>
      {children}
    </p>
  )
}

export function FormMessage({
  id,
  className,
  children,
}: {
  id?: string
  className?: string
  children?: ReactNode
}) {
  if (!children) return null
  return (
    <p id={id} role="alert" className={cn('text-xs font-medium text-destructive', className)}>
      {children}
    </p>
  )
}

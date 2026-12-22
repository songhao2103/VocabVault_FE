import type { ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Right-aligned actions (buttons). */
  actions?: ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between', className)}
    >
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export interface PageContainerProps extends Partial<PageHeaderProps> {
  children: ReactNode
  /** Overrides the route-level document title. */
  documentTitle?: string
  /** `full` removes the max width (dense data screens). */
  width?: 'default' | 'full' | 'narrow'
  className?: string
}

const WIDTH = { default: 'max-w-7xl', full: 'max-w-none', narrow: 'max-w-3xl' } as const

/** Standard page wrapper: consistent spacing, header and width. */
export function PageContainer({
  title,
  description,
  actions,
  children,
  documentTitle,
  width = 'default',
  className,
}: PageContainerProps) {
  useDocumentTitle(documentTitle ?? (typeof title === 'string' ? title : undefined))
  return (
    <div className={cn('mx-auto flex w-full flex-col gap-6', WIDTH[width], className)}>
      {title && <PageHeader title={title} description={description} actions={actions} />}
      {children}
    </div>
  )
}

import type { ReactNode } from 'react'
import { AppCard } from '@/components/common'

/** Section wrapper for the component catalogue pages. */
export function ShowcaseSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <AppCard title={title} description={description}>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </AppCard>
  )
}

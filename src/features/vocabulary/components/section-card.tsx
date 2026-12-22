import type { ReactNode } from 'react'
import { AppCard } from '@/components/common'

export interface SectionCardProps {
  icon: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  id?: string
}

/** Card used by every block of the word editor. */
export function SectionCard({ icon, title, description, actions, children, id }: SectionCardProps) {
  return (
    <section id={id} className="scroll-mt-20">
      <AppCard
        title={
          <span className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            {icon}
            {title}
          </span>
        }
        description={description}
        actions={actions}
        contentClassName="grid gap-4"
      >
        {children}
      </AppCard>
    </section>
  )
}

/** Small "nothing yet" text inside a section. */
export function SectionEmpty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
      {children}
    </p>
  )
}

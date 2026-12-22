import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

export interface AppTabItem {
  value: string
  label: ReactNode
  icon?: ReactNode
  content: ReactNode
  disabled?: boolean
  hidden?: boolean
}

export interface AppTabsProps {
  items: readonly AppTabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  className?: string
  listClassName?: string
}

export function AppTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  listClassName,
}: AppTabsProps) {
  const visible = items.filter((item) => !item.hidden)
  return (
    <Tabs
      value={value}
      defaultValue={defaultValue ?? visible[0]?.value}
      onValueChange={onValueChange}
      className={cn('gap-4', className)}
    >
      <TabsList className={listClassName}>
        {visible.map((item) => (
          <TabsTrigger key={item.value} value={item.value} disabled={item.disabled}>
            {item.icon}
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {visible.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}

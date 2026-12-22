import type { ReactNode } from 'react'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export type AppDropdownItem =
  | {
      type?: 'item'
      key: string
      label: ReactNode
      icon?: ReactNode
      shortcut?: string
      disabled?: boolean
      destructive?: boolean
      hidden?: boolean
      onSelect: () => void
    }
  | {
      type: 'checkbox'
      key: string
      label: ReactNode
      checked: boolean
      disabled?: boolean
      hidden?: boolean
      onCheckedChange: (checked: boolean) => void
    }
  | { type: 'separator'; key: string; hidden?: boolean }
  | { type: 'label'; key: string; label: ReactNode; hidden?: boolean }
  | {
      type: 'sub'
      key: string
      label: ReactNode
      icon?: ReactNode
      items: AppDropdownItem[]
      hidden?: boolean
    }

export interface AppDropdownProps {
  trigger: ReactNode
  items: readonly AppDropdownItem[]
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
  /** Extra content rendered before the items (e.g. user info header). */
  header?: ReactNode
}

function renderItems(items: readonly AppDropdownItem[]): ReactNode {
  return items
    .filter((item) => !item.hidden)
    .map((item) => {
      switch (item.type) {
        case 'separator':
          return <DropdownMenuSeparator key={item.key} />
        case 'label':
          return <DropdownMenuLabel key={item.key}>{item.label}</DropdownMenuLabel>
        case 'checkbox':
          return (
            <DropdownMenuCheckboxItem
              key={item.key}
              checked={item.checked}
              disabled={item.disabled}
              onCheckedChange={(checked) => item.onCheckedChange(checked === true)}
              onSelect={(event) => event.preventDefault()}
            >
              {item.label}
            </DropdownMenuCheckboxItem>
          )
        case 'sub':
          return (
            <DropdownMenuSub key={item.key}>
              <DropdownMenuSubTrigger>
                {item.icon}
                {item.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>{renderItems(item.items)}</DropdownMenuSubContent>
            </DropdownMenuSub>
          )
        default:
          return (
            <DropdownMenuItem
              key={item.key}
              disabled={item.disabled}
              variant={item.destructive ? 'destructive' : 'default'}
              onSelect={item.onSelect}
            >
              {item.icon}
              {item.label}
              {item.shortcut && <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>}
            </DropdownMenuItem>
          )
      }
    })
}

/**
 * Data-driven dropdown menu.
 * @example
 * <AppDropdown trigger={<AppButton size="icon" variant="ghost"><MoreHorizontal /></AppButton>}
 *   items={[{ key: 'edit', label: 'Sửa', icon: <Pencil />, onSelect: edit },
 *           { type: 'separator', key: 's' },
 *           { key: 'delete', label: 'Xoá', destructive: true, onSelect: remove }]} />
 */
export function AppDropdown({
  trigger,
  items,
  align = 'end',
  side,
  className,
  header,
}: AppDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} side={side} className={className}>
        {header}
        {renderItems(items)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

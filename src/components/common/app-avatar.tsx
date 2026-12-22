import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { getInitials } from '@/utils/string'

const SIZE_CLASS = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-base',
} as const

export interface AppAvatarProps {
  name: string
  src?: string | null
  size?: keyof typeof SIZE_CLASS
  className?: string
}

/** Image with initials fallback. */
export function AppAvatar({ name, src, size = 'sm', className }: AppAvatarProps) {
  return (
    <Avatar className={cn(SIZE_CLASS[size], className)}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className="bg-primary/10 font-medium text-primary">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

import { LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { AppAvatar } from '@/components/common/app-avatar'
import { AppDropdown } from '@/components/common/app-dropdown'
import { useLogout } from '@/features/auth'
import { useAuth } from '@/hooks/use-auth'

export function UserMenu() {
  const { user, roleNames } = useAuth()
  const logout = useLogout()
  const navigate = useNavigate()
  if (!user) return null

  return (
    <AppDropdown
      className="w-60"
      header={
        <div className="flex items-center gap-3 px-2 py-2">
          <AppAvatar name={user.displayName} src={user.avatarUrl} size="md" />
          <div className="grid min-w-0 text-sm">
            <span className="truncate font-medium">{user.displayName}</span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
            {roleNames.length > 0 && (
              <span className="truncate text-xs text-muted-foreground">{roleNames.join(', ')}</span>
            )}
          </div>
        </div>
      }
      items={[
        { type: 'separator', key: 'sep-1' },
        {
          key: 'profile',
          label: 'Tài khoản của tôi',
          icon: <UserRound />,
          onSelect: () => navigate('/profile'),
        },
        { type: 'separator', key: 'sep-2' },
        {
          key: 'logout',
          label: 'Đăng xuất',
          icon: <LogOut />,
          destructive: true,
          onSelect: () => logout.mutate(),
        },
      ]}
      trigger={
        <button
          type="button"
          aria-label="Tài khoản"
          className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AppAvatar name={user.displayName} src={user.avatarUrl} size="sm" />
        </button>
      }
    />
  )
}

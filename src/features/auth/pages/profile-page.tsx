import { AppAvatar, AppBadge, AppCard, PageContainer } from '@/components/common'
import { useAuth } from '@/hooks/use-auth'
import { usePermission } from '@/hooks/use-permission'

/** Shows the user snapshot returned by login (the backend has no "me" endpoint yet). */
export function ProfilePage() {
  const { user } = useAuth()
  const { permissions } = usePermission()

  if (!user) return null

  return (
    <PageContainer
      title="Tài khoản của tôi"
      description="Thông tin tài khoản và quyền hiện tại"
      width="narrow"
    >
      <AppCard>
        <div className="flex items-center gap-4">
          <AppAvatar name={user.displayName} src={user.avatarUrl} size="lg" />
          <div className="grid gap-1">
            <p className="text-lg font-semibold">{user.displayName}</p>
            <p className="text-sm text-muted-foreground">
              @{user.userName} · {user.email}
              {user.phoneNumber ? ` · ${user.phoneNumber}` : ''}
            </p>
            <div className="flex flex-wrap gap-1">
              {user.roles.map((role) => (
                <AppBadge key={role.id} variant="secondary">
                  {role.name}
                </AppBadge>
              ))}
            </div>
          </div>
        </div>
      </AppCard>
      {permissions.size > 0 && (
        <AppCard
          title="Quyền hiệu lực"
          description="Tổng hợp quyền gán trực tiếp và quyền thông qua vai trò. Chỉ dùng cho trải nghiệm giao diện, backend vẫn kiểm tra quyền cho mọi yêu cầu."
        >
          <div className="flex flex-wrap gap-1.5">
            {Array.from(permissions)
              .sort()
              .map((code) => (
                <AppBadge key={code} variant="outline" className="font-mono">
                  {code}
                </AppBadge>
              ))}
          </div>
        </AppCard>
      )}
    </PageContainer>
  )
}

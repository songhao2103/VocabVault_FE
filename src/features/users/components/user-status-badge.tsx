import { AppBadge } from '@/components/common'

export function UserStatusBadge({ isLocked }: { isLocked: boolean }) {
  return isLocked ? (
    <AppBadge variant="destructive" dot>
      Đã khoá
    </AppBadge>
  ) : (
    <AppBadge variant="success" dot>
      Hoạt động
    </AppBadge>
  )
}

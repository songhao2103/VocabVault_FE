import { AppBadge, type AppBadgeVariant } from '@/components/common/app-badge'

export interface StatusConfig {
  label: string
  variant: AppBadgeVariant
}

export interface StatusBadgeProps<TStatus extends string> {
  status: NoInfer<TStatus> | null | undefined
  /** Each feature defines its own status → label/variant map. */
  config: Record<TStatus, StatusConfig>
  dot?: boolean
  className?: string
}

/**
 * Generic status chip. Keeps status presentation consistent without
 * hardcoding business statuses in the base.
 * @example
 * const USER_STATUS = { active: { label: 'Hoạt động', variant: 'success' }, locked: { label: 'Đã khoá', variant: 'destructive' } } satisfies Record<UserStatus, StatusConfig>
 * <StatusBadge status={user.status} config={USER_STATUS} />
 */
export function StatusBadge<TStatus extends string>({
  status,
  config,
  dot = true,
  className,
}: StatusBadgeProps<TStatus>) {
  if (!status) return null
  const item = config[status] as StatusConfig | undefined
  return (
    <AppBadge variant={item?.variant ?? 'outline'} dot={dot} className={className}>
      {item?.label ?? status}
    </AppBadge>
  )
}

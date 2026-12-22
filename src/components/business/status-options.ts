import type { StatusConfig } from './status-badge'

/** Builds `Option[]` for selects/filters from a status config. */
export function statusOptions<TStatus extends string>(config: Record<TStatus, StatusConfig>) {
  return (Object.entries(config) as [TStatus, StatusConfig][]).map(([value, item]) => ({
    value,
    label: item.label,
  }))
}

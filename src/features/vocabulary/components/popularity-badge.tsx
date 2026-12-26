import { AppBadge } from '@/components/common'
import { POPULARITY_CONFIG } from '../constants'
import type { Popularity } from '../types'

export function PopularityBadge({ value }: { value: Popularity | null }) {
  if (value === null) return <span className="text-muted-foreground">Chưa đánh giá</span>
  const { label, badge } = POPULARITY_CONFIG[value]
  return <AppBadge variant={badge}>{label}</AppBadge>
}

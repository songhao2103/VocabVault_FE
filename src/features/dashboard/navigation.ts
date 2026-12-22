import { LayoutDashboard } from 'lucide-react'
import type { NavItem } from '@/types/navigation'

export const dashboardNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard, path: '/', end: true },
]

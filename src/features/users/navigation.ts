import { Users } from 'lucide-react'
import type { NavItem } from '@/types/navigation'
import { USER_PERMISSIONS } from './constants'

export const userNavItems: NavItem[] = [
  {
    id: 'users',
    label: 'Người dùng',
    icon: Users,
    path: '/users',
    permission: USER_PERMISSIONS.view,
  },
]

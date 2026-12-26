import { ShieldCheck } from 'lucide-react'
import type { NavItem } from '@/types/navigation'
import { ROLE_PERMISSIONS } from './constants'

export const accessControlNavItems: NavItem[] = [
  {
    id: 'roles',
    label: 'Vai trò',
    icon: ShieldCheck,
    path: '/roles',
    permission: ROLE_PERMISSIONS.view,
  },
]

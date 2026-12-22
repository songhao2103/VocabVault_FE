import { Users } from 'lucide-react'
import type { NavItem } from '@/types/navigation'

// No permission gate yet: every screen is open, the API answers 403 when needed.
export const userNavItems: NavItem[] = [
  { id: 'users', label: 'Người dùng', icon: Users, path: '/users' },
]

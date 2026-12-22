import { ShieldCheck } from 'lucide-react'
import type { NavItem } from '@/types/navigation'

// No permission gate yet: every screen is open, the API answers 403 when needed.
export const accessControlNavItems: NavItem[] = [
  { id: 'roles', label: 'Vai trò', icon: ShieldCheck, path: '/roles' },
]

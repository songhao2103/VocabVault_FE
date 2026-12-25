import { accessControlNavItems } from '@/features/access-control'
import { dashboardNavItems } from '@/features/dashboard'
import { exerciseNavItems } from '@/features/exercises'
import { showcaseNavItems } from '@/features/showcase'
import { userNavItems } from '@/features/users'
import { vocabularyNavItems } from '@/features/vocabulary'
import type { NavSection } from '@/types/navigation'

/**
 * Sidebar composition. Features own their items (labels, icons, permissions);
 * the app only decides grouping and order. Items the user cannot access are
 * filtered out at render time.
 */
export const navigation: NavSection[] = [
  { id: 'main', items: [...dashboardNavItems, ...vocabularyNavItems, ...exerciseNavItems] },
  { id: 'system', title: 'Hệ thống', items: [...userNavItems, ...accessControlNavItems] },
  { id: 'dev', title: 'Phát triển', items: [...showcaseNavItems] },
]

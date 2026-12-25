import { Dumbbell } from 'lucide-react'
import type { NavItem } from '@/types/navigation'
import { EXERCISE_PERMISSION, EXERCISES_PATH } from './constants'

export const exerciseNavItems: NavItem[] = [
  {
    id: 'exercises',
    label: 'Bài tập',
    icon: Dumbbell,
    path: EXERCISES_PATH,
    permission: EXERCISE_PERMISSION,
  },
]

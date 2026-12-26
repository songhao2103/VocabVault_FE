import { BookA, Sparkles } from 'lucide-react'
import type { NavItem } from '@/types/navigation'
import { AI_PERMISSION } from './api/ai.api'
import { AI_ASSISTANT_PATH, VOCABULARY_PERMISSIONS, WORDS_PATH } from './constants'

export const vocabularyNavItems: NavItem[] = [
  {
    id: 'words',
    label: 'Sổ từ vựng',
    icon: BookA,
    path: WORDS_PATH,
    permission: VOCABULARY_PERMISSIONS.view,
  },
  {
    id: 'ai-assistant',
    label: 'Trợ lý AI',
    icon: Sparkles,
    path: AI_ASSISTANT_PATH,
    permission: AI_PERMISSION,
  },
]

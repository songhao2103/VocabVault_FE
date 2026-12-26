import { defineRoutes, lazyPage } from '@/lib/router'
import { AI_PERMISSION } from './api/ai.api'
import { VOCABULARY_PERMISSIONS } from './constants'

/** Registered by the app router (app/router/registry.ts). */
export const vocabularyRoutes = defineRoutes([
  {
    path: '/words',
    handle: { breadcrumb: 'Sổ từ vựng', permission: VOCABULARY_PERMISSIONS.view },
    children: [
      {
        index: true,
        handle: { title: 'Sổ từ vựng' },
        lazy: lazyPage(() => import('./pages/words-list-page'), 'WordsListPage'),
      },
      {
        path: 'new',
        handle: {
          title: 'Thêm từ mới',
          breadcrumb: 'Thêm từ',
          permission: VOCABULARY_PERMISSIONS.create,
        },
        lazy: lazyPage(() => import('./pages/word-create-page'), 'WordCreatePage'),
      },
      {
        path: ':id',
        handle: { title: 'Chi tiết từ', breadcrumb: 'Chi tiết' },
        lazy: lazyPage(() => import('./pages/word-edit-page'), 'WordEditPage'),
      },
    ],
  },
  {
    path: '/ai-assistant',
    handle: { title: 'Trợ lý AI', breadcrumb: 'Trợ lý AI', permission: AI_PERMISSION },
    lazy: lazyPage(() => import('./pages/ai-assistant-page'), 'AiAssistantPage'),
  },
])

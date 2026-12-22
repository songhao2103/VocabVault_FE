import { defineRoutes, lazyPage } from '@/lib/router'

/** Registered by the app router (app/router/registry.ts). */
export const vocabularyRoutes = defineRoutes([
  {
    path: '/words',
    handle: { breadcrumb: 'Sổ từ vựng' },
    children: [
      {
        index: true,
        handle: { title: 'Sổ từ vựng' },
        lazy: lazyPage(() => import('./pages/words-list-page'), 'WordsListPage'),
      },
      {
        path: 'new',
        handle: { title: 'Thêm từ mới', breadcrumb: 'Thêm từ' },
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
    handle: { title: 'Trợ lý AI', breadcrumb: 'Trợ lý AI' },
    lazy: lazyPage(() => import('./pages/ai-assistant-page'), 'AiAssistantPage'),
  },
])

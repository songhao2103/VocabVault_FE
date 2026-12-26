import { defineRoutes, lazyPage } from '@/lib/router'
import { EXERCISE_PERMISSION } from './constants'

export const exerciseRoutes = defineRoutes([
  {
    path: '/exercises',
    handle: { breadcrumb: 'Bài tập', permission: EXERCISE_PERMISSION },
    children: [
      {
        index: true,
        handle: { title: 'Bài tập' },
        lazy: lazyPage(() => import('./pages/exercise-setup-page'), 'ExerciseSetupPage'),
      },
      {
        path: 'history',
        handle: { title: 'Lịch sử làm bài', breadcrumb: 'Lịch sử' },
        lazy: lazyPage(() => import('./pages/exercise-history-page'), 'ExerciseHistoryPage'),
      },
      {
        path: 'sessions/:id',
        handle: { title: 'Làm bài', breadcrumb: 'Làm bài' },
        lazy: lazyPage(() => import('./pages/exercise-session-page'), 'ExerciseSessionPage'),
      },
    ],
  },
])

import { defineRoutes, lazyPage } from '@/lib/router'
import { ExerciseGate } from './components/exercise-gate'

export const exerciseRoutes = defineRoutes([
  {
    path: '/exercises',
    handle: { breadcrumb: 'Bài tập' },
    // Not `handle.permission`: it would show the 403 page while permissions are loading.
    Component: ExerciseGate,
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

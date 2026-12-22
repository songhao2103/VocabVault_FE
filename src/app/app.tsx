import { RouterProvider } from 'react-router'
import { initializeSession, setupAuthBridge } from '@/features/auth'
import { configureApi } from './config/api.config'
import { createQueryClient } from './config/query-client'
import { AppProviders } from './providers/app-providers'
import { createAppRouter } from './router'

// Composition root: wire infrastructure once, before the first render.
configureApi()
const queryClient = createQueryClient()
const router = createAppRouter()
setupAuthBridge(queryClient)
// Route guards show a loading state until the session is restored.
void initializeSession()

export function App() {
  return (
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}

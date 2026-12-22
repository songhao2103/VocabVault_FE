import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from '@/lib/env'
import '@/styles/globals.css'

/** Starts the MSW worker before the app sends any request (mock mode only). */
async function enableMocking() {
  if (!env.enableMockApi) return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
}

async function main() {
  await enableMocking()
  // Imported after mocking so the session bootstrap request is intercepted.
  const { App } = await import('./app/app')
  const container = document.getElementById('root')
  if (!container) throw new Error('Root element #root not found')
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void main()

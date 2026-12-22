import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { lazy, Suspense, type ReactNode } from 'react'
import {
  AppErrorBoundary,
  AppToaster,
  ConfirmDialogProvider,
  LoadingOverlay,
} from '@/components/common'
import { TooltipProvider } from '@/components/ui/tooltip'
import { env } from '@/lib/env'
import { ServerErrorPage } from '../pages/server-error-page'
import { ThemeSync } from './theme-sync'

const ReactQueryDevtools = env.enableQueryDevtools
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : null

export interface AppProvidersProps {
  queryClient: QueryClient
  children: ReactNode
}

/** Global providers, in dependency order. Router-independent. */
export function AppProviders({ queryClient, children }: AppProvidersProps) {
  return (
    <AppErrorBoundary fallback={() => <ServerErrorPage />}>
      <QueryClientProvider client={queryClient}>
        <ThemeSync />
        <TooltipProvider delayDuration={300}>
          <ConfirmDialogProvider>
            {children}
            <AppToaster />
            <LoadingOverlay />
          </ConfirmDialogProvider>
        </TooltipProvider>
        {ReactQueryDevtools && (
          <Suspense fallback={null}>
            <ReactQueryDevtools buttonPosition="bottom-left" />
          </Suspense>
        )}
      </QueryClientProvider>
    </AppErrorBoundary>
  )
}

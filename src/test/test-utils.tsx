import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { ConfirmDialogProvider } from '@/components/common/confirm-dialog-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useAuthStore } from '@/stores/auth.store'
import { useUserStore } from '@/stores/user.store'
import type { AuthUser } from '@/types/auth'

/** Fresh QueryClient per test: no retries, no cache sharing. */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
}

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient
  /** Initial URL for the memory router. */
  route?: string
  /** Extra routes rendered next to the element under test. */
  routes?: RouteObject[]
}

/**
 * Renders a component with app-level providers + a memory router.
 * Returns user-event bound to the document and the query client.
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    route = '/',
    routes = [],
    ...options
  }: RenderWithProvidersOptions = {},
) {
  const router = createMemoryRouter([{ path: '*', element: ui }, ...routes], {
    initialEntries: [route],
  })
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ConfirmDialogProvider>{children}</ConfirmDialogProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
  return {
    user: userEvent.setup(),
    queryClient,
    router,
    ...render(<RouterProvider router={router} />, { wrapper: Wrapper, ...options }),
  }
}

/** Puts the stores in an authenticated state with the given permissions. */
export function mockSession(permissions: string[] = ['*'], overrides: Partial<AuthUser> = {}) {
  const user: AuthUser = {
    id: 'u-test',
    userName: 'tester',
    displayName: 'Test User',
    email: 'tester@example.com',
    roles: [],
    permissions,
    ...overrides,
  }
  useAuthStore.setState({ tokens: { accessToken: 'test-token' }, user, status: 'authenticated' })
  useUserStore.getState().setUser(user)
  return user
}

export function resetSession() {
  useAuthStore.setState({ tokens: null, user: null, status: 'idle' })
  useUserStore.getState().setUser(null)
}

export * from '@testing-library/react'
export { userEvent }

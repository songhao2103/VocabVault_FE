import { act } from 'react'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { protectedRoutes } from '@/app/router/registry'
import type { AppRoute } from '@/lib/router'
import { useUserStore } from '@/stores/user.store'
import { mockSession, render, resetSession, screen } from '@/test/test-utils'
import { PermissionProvider } from './permission-provider'

const renderPage = () => {
  const router = createMemoryRouter(
    [
      {
        element: (
          <PermissionProvider>
            <Outlet />
          </PermissionProvider>
        ),
        children: [
          {
            path: '/users',
            handle: { permission: 'User.View' },
            children: [
              { index: true, element: <p>list</p> },
              { path: ':id', handle: { permission: 'UserAccess.View' }, element: <p>detail</p> },
            ],
          },
          { path: '/profile', element: <p>profile</p> },
        ],
      },
      { path: '/403', element: <p>forbidden</p> },
    ],
    { initialEntries: ['/users'] },
  )
  render(<RouterProvider router={router} />)
  return router
}
const grant = (codes: string[]) => act(() => useUserStore.getState().setGrantedPermissions(codes))

beforeEach(() => void mockSession([]))
afterEach(resetSession)

describe('PermissionProvider', () => {
  it('waits for the permissions, then shows the page', () => {
    const router = renderPage()
    expect(screen.queryByText('list')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/users')
    grant(['User.View'])
    expect(screen.getByText('list')).toBeInTheDocument()
  })

  it('redirects to /403 without the permission', async () => {
    const router = renderPage()
    grant(['Vocabulary.View'])
    expect(await screen.findByText('forbidden')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/403')
  })

  it('checks parent and child permissions', async () => {
    const router = renderPage()
    grant(['User.View'])
    await act(() => router.navigate('/users/1'))
    expect(router.state.location.pathname).toBe('/403')
  })

  it('opens pages without requirement and does not redirect when loading failed', async () => {
    const router = renderPage()
    act(() => useUserStore.getState().setPermissionsStatus('error'))
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/users')
    await act(() => router.navigate('/profile'))
    expect(screen.getByText('profile')).toBeInTheDocument()
  })
})

it('every business route declares its permission', () => {
  const byPath = (path: string) => protectedRoutes.find((r: AppRoute) => r.path === path)
  expect(byPath('/words')?.handle?.permission).toBe('Vocabulary.View')
  expect(byPath('/ai-assistant')?.handle?.permission).toBe('AiAssistant.Use')
  expect(byPath('/exercises')?.handle?.permission).toBe('Exercise.Use')
  expect(byPath('/users')?.handle?.permission).toBe('User.View')
  expect(byPath('/roles')?.handle?.permission).toBe('Role.View')
})

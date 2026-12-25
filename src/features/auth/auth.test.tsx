import { http, HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { server } from '@/mocks/node'
import { apiClient } from '@/services'
import { useAuthStore } from '@/stores/auth.store'
import { useUserStore } from '@/stores/user.store'
import { createTestQueryClient, renderWithProviders, screen, waitFor } from '@/test/test-utils'
import { readValueObject, toAuthTokens, toAuthUser } from './mappers'
import { LoginPage } from './pages/login-page'
import { RegisterPage } from './pages/register-page'
import { endSession, initializeSession, setupAuthBridge, signOut } from './session'

/** ID token handed over by the fake Google button below. */
const google = vi.hoisted(() => ({ credential: undefined as string | undefined }))
vi.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => children,
  GoogleLogin: (props: {
    onSuccess: (response: { credential?: string }) => void
    onError: () => void
  }) => (
    <button
      type="button"
      onClick={() =>
        google.credential ? props.onSuccess({ credential: google.credential }) : props.onError()
      }
    >
      Google
    </button>
  ),
}))

// Same wiring as app.tsx: the HTTP layer gets tokens from the auth feature.
let teardown: () => void
beforeAll(() => {
  teardown = setupAuthBridge(createTestQueryClient())
})
afterAll(() => teardown())
afterEach(() => endSession())

const userInfo = {
  id: 'u-1',
  email: { value: 'a@example.com' },
  phoneNumber: null,
  userName: 'alice',
  avatar: null,
  isLocked: false,
}

describe('auth mappers', () => {
  it('maps the login response (accesstoken + value objects)', () => {
    expect(toAuthTokens({ accesstoken: 'a', refreshToken: 'r' })).toEqual({
      accessToken: 'a',
      refreshToken: 'r',
    })
    expect(toAuthUser({ ...userInfo, phoneNumber: { value: '0901' } })).toMatchObject({
      id: 'u-1',
      userName: 'alice',
      displayName: 'alice',
      email: 'a@example.com',
      phoneNumber: '0901',
      roles: [],
      permissions: [],
    })
  })

  it('reads value objects and plain values', () => {
    expect(readValueObject({ value: 'x' })).toBe('x')
    expect(readValueObject('x')).toBe('x')
    expect(readValueObject(null)).toBeUndefined()
  })
})

async function submitLogin(email: string, password: string) {
  const view = renderWithProviders(<LoginPage />)
  await view.user.type(screen.getByLabelText(/email/i), email)
  await view.user.type(screen.getByLabelText(/mật khẩu/i), password)
  await view.user.click(screen.getByRole('button', { name: 'Đăng nhập' }))
  return view
}

describe('LoginPage (integration with mock API)', () => {
  it('shows a credentials error for a 401', async () => {
    await submitLogin('admin@example.com', 'wrong-password')
    expect(await screen.findByText('Email hoặc mật khẩu không đúng.')).toBeInTheDocument()
    expect(useAuthStore.getState().status).not.toBe('authenticated')
    expect(useAuthStore.getState().tokens).toBeNull()
  })

  it('maps error.details (PascalCase) onto the form fields', async () => {
    server.use(
      http.post('*/api/Auth/login', () =>
        HttpResponse.json(
          {
            success: false,
            data: null,
            error: {
              code: 'Validation.Failed',
              message: 'Dữ liệu không hợp lệ',
              details: { Email: ['Email đã bị chặn.'] },
            },
            statusCode: 400,
          },
          { status: 400 },
        ),
      ),
    )
    await submitLogin('admin@example.com', 'Admin@123')
    expect(await screen.findByText('Email đã bị chặn.')).toBeInTheDocument()
  })

  it('refuses to start a session for a locked account', async () => {
    await submitLogin('locked@example.com', 'Locked@123')
    expect(await screen.findByText(/tài khoản của bạn đã bị khoá/i)).toBeInTheDocument()
    expect(useAuthStore.getState().tokens).toBeNull()
  })

  it('logs in, stores tokens + user and sends the bearer token afterwards', async () => {
    await submitLogin('admin@example.com', 'Admin@123')
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'))

    const { tokens, user } = useAuthStore.getState()
    expect(tokens?.accessToken).toMatch(/^mock-access\.u-admin\./)
    expect(tokens?.refreshToken).toMatch(/^mock-refresh\./)
    expect(user?.email).toBe('admin@example.com')
    expect(useUserStore.getState().user?.userName).toBe('admin')

    let authorization: string | null = null
    server.use(
      http.get('*/api/echo', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({ success: true, data: 1, error: null, statusCode: 200 })
      }),
    )
    await expect(apiClient.get('/echo')).resolves.toBe(1)
    expect(authorization).toBe(`Bearer ${tokens?.accessToken}`)
  })

  it('does not attach a token to the login request', async () => {
    useAuthStore.setState({ tokens: { accessToken: 'stale' } })
    let authorization: string | null = 'unset'
    server.use(
      http.post('*/api/Auth/login', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({}, { status: 401 })
      }),
    )
    await submitLogin('admin@example.com', 'Admin@123')
    await screen.findByText('Email hoặc mật khẩu không đúng.')
    expect(authorization).toBeNull()
  })
})

async function submitRegister(email: string, password: string, confirmPassword = password) {
  const view = renderWithProviders(<RegisterPage />)
  await view.user.type(screen.getByLabelText(/tên hiển thị/i), '  Nguyễn Văn A ')
  await view.user.type(screen.getByLabelText(/email/i), email)
  await view.user.type(screen.getByLabelText(/^mật khẩu/i), password)
  await view.user.type(screen.getByLabelText(/nhập lại mật khẩu/i), confirmPassword)
  await view.user.click(screen.getByRole('button', { name: 'Đăng ký' }))
  return view
}

describe('RegisterPage (integration with mock API)', () => {
  it('creates the account and signs the user in', async () => {
    await submitRegister('new-user@example.com', 'password')
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'))
    const { tokens, user } = useAuthStore.getState()
    expect(tokens?.refreshToken).toMatch(/^mock-refresh\./)
    expect(user).toMatchObject({ email: 'new-user@example.com', userName: 'Nguyễn Văn A' })
  })

  it('shows a duplicate email on the email field', async () => {
    await submitRegister('admin@example.com', 'password')
    expect(await screen.findByText('Email đã được đăng ký.')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInvalid()
    expect(useAuthStore.getState().tokens).toBeNull()
  })

  it('rejects a mismatched confirmation without calling the API', async () => {
    let calls = 0
    server.use(
      http.post('*/api/Auth/register', () => {
        calls += 1
        return HttpResponse.error()
      }),
    )
    await submitRegister('other@example.com', 'password', 'passwore')
    expect(await screen.findByText('Mật khẩu nhập lại không khớp')).toBeInTheDocument()
    expect(calls).toBe(0)
  })

  it('keeps ?redirect= when switching from login to register', async () => {
    const { user, router } = renderWithProviders(<LoginPage />, {
      route: '/login?redirect=%2Fprofile',
    })
    await user.click(screen.getByRole('link', { name: 'Đăng ký' }))
    expect(router.state.location).toMatchObject({
      pathname: '/register',
      search: '?redirect=%2Fprofile',
    })
  })
})

describe('GoogleSignIn (integration with mock API)', () => {
  function idToken(claims: object) {
    const bytes = new TextEncoder().encode(JSON.stringify(claims))
    return `header.${btoa(String.fromCharCode(...bytes))}.signature`
  }

  async function clickGoogle(credential?: string) {
    google.credential = credential
    const view = renderWithProviders(<LoginPage />)
    await view.user.click(screen.getByRole('button', { name: 'Google' }))
  }

  function failWith(status: number, code: string) {
    server.use(
      http.post('*/api/Auth/google', () =>
        HttpResponse.json(
          {
            success: false,
            data: null,
            error: { code, message: 'x', details: null },
            statusCode: status,
          },
          { status },
        ),
      ),
    )
  }

  it('creates the account and starts the session', async () => {
    await clickGoogle(idToken({ email: 'gg@gmail.com', name: 'Nguyễn Văn A', picture: 'p.png' }))
    await waitFor(() => expect(useAuthStore.getState().status).toBe('authenticated'))
    expect(useAuthStore.getState().tokens?.refreshToken).toMatch(/^mock-refresh\./)
    expect(useAuthStore.getState().user).toMatchObject({
      email: 'gg@gmail.com',
      userName: 'Nguyễn Văn A',
      avatarUrl: 'p.png',
    })
  })

  it('sends only the ID token, without a bearer token', async () => {
    useAuthStore.setState({ tokens: { accessToken: 'stale' } })
    let body: unknown
    let authorization: string | null = 'unset'
    server.use(
      http.post('*/api/Auth/google', async ({ request }) => {
        body = await request.json()
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({}, { status: 500 })
      }),
    )
    await clickGoogle('the-id-token')
    await screen.findByText(/hệ thống đang gặp sự cố/i)
    expect(body).toEqual({ idToken: 'the-id-token' })
    expect(authorization).toBeNull()
  })

  it('points to the password login when the email already has an account', async () => {
    await clickGoogle(idToken({ email: 'admin@example.com' }))
    expect(await screen.findByText(/vui lòng đăng nhập bằng mật khẩu/i)).toBeInTheDocument()
    expect(useAuthStore.getState().tokens).toBeNull()
  })

  it('shows a rejected token as a failed sign-in and never refreshes', async () => {
    let refreshes = 0
    server.use(
      http.post('*/api/Auth/refresh', () => {
        refreshes += 1
        return HttpResponse.error()
      }),
    )
    failWith(401, 'Auth.InvalidGoogleToken')
    await clickGoogle('bad')
    expect(await screen.findByText(/google không thành công/i)).toBeInTheDocument()
    expect(refreshes).toBe(0)
  })

  it('tells the user when the account is locked', async () => {
    failWith(403, 'Auth.UserLocked')
    await clickGoogle('locked')
    expect(await screen.findByText(/tài khoản của bạn đã bị khoá/i)).toBeInTheDocument()
  })

  it('shows an error when Google returns no credential', async () => {
    await clickGoogle()
    expect(await screen.findByText(/google không thành công/i)).toBeInTheDocument()
  })
})

describe('session', () => {
  it('becomes unauthenticated without a persisted session', async () => {
    await initializeSession()
    expect(useAuthStore.getState().status).toBe('unauthenticated')
  })

  it('restores tokens + user snapshot', async () => {
    useAuthStore.setState({
      tokens: { accessToken: 't' },
      user: toAuthUser(userInfo),
      status: 'idle',
    })
    await initializeSession()
    expect(useAuthStore.getState().status).toBe('authenticated')
    expect(useUserStore.getState().user?.userName).toBe('alice')
  })

  it('loads the permissions of the signed-in user', async () => {
    useAuthStore.setState({ tokens: { accessToken: 't' }, user: toAuthUser(userInfo) })
    await initializeSession()
    await waitFor(() => expect(useUserStore.getState().permissionsStatus).toBe('ready'))
    expect(useUserStore.getState().permissions.has('AiAssistant.Use')).toBe(true)
  })

  it('keeps no permission when loading them fails', async () => {
    server.use(
      http.get('*/api/users/me/permissions', () =>
        HttpResponse.json(
          {
            success: false,
            data: null,
            error: { code: 'Server.Error', message: 'x' },
            statusCode: 500,
          },
          { status: 500 },
        ),
      ),
    )
    useAuthStore.setState({ tokens: { accessToken: 't' }, user: toAuthUser(userInfo) })
    await initializeSession()
    await waitFor(() => expect(useUserStore.getState().permissionsStatus).toBe('error'))
    expect(useUserStore.getState().permissions.size).toBe(0)
  })

  it('clears a persisted session that has no user snapshot', async () => {
    useAuthStore.setState({ tokens: { accessToken: 'garbage' }, user: null, status: 'idle' })
    await initializeSession()
    expect(useAuthStore.getState()).toMatchObject({ tokens: null, status: 'unauthenticated' })
  })

  it('ends the session on a 401 without envelope (auth middleware)', async () => {
    useAuthStore.setState({ tokens: { accessToken: 't' }, user: toAuthUser(userInfo) })
    await initializeSession()
    server.use(http.get('*/api/secure', () => new HttpResponse(null, { status: 401 })))
    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(useAuthStore.getState()).toMatchObject({ tokens: null, user: null })
    expect(useUserStore.getState().user).toBeNull()
  })

  it('keeps the session on a 403', async () => {
    useAuthStore.setState({ tokens: { accessToken: 't' }, user: toAuthUser(userInfo) })
    await initializeSession()
    server.use(http.get('*/api/secure', () => new HttpResponse(null, { status: 403 })))
    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'forbidden' })
    expect(useAuthStore.getState().status).toBe('authenticated')
  })
})

describe('token refresh', () => {
  const echoOk = HttpResponse.json({ success: true, data: 'ok', error: null, statusCode: 200 })

  /** `/api/secure` accepts only `Bearer <accepted>`, otherwise 401. */
  function secureEndpoint(accepted: () => string | undefined) {
    let calls = 0
    server.use(
      http.get('*/api/secure', ({ request }) => {
        calls += 1
        return request.headers.get('Authorization') === `Bearer ${accepted()}`
          ? echoOk.clone()
          : new HttpResponse(null, { status: 401 })
      }),
    )
    return () => calls
  }

  async function signIn(refreshToken = 'r-old') {
    useAuthStore.setState({
      tokens: { accessToken: 'a-old', refreshToken },
      user: toAuthUser(userInfo),
    })
    await initializeSession()
  }

  it('refreshes on a 401, stores both new tokens and replays the request', async () => {
    let refreshBody: unknown
    let refreshAuthorization: string | null = 'unset'
    server.use(
      http.post('*/api/Auth/refresh', async ({ request }) => {
        refreshBody = await request.json()
        refreshAuthorization = request.headers.get('Authorization')
        return HttpResponse.json({
          success: true,
          data: { accesstoken: 'a-new', refreshToken: 'r-new' },
          error: null,
          statusCode: 200,
        })
      }),
    )
    const calls = secureEndpoint(() => 'a-new')
    await signIn()

    await expect(apiClient.get('/secure')).resolves.toBe('ok')
    expect(calls()).toBe(2)
    expect(refreshBody).toEqual({ refreshToken: 'r-old' })
    expect(refreshAuthorization).toBeNull()
    expect(useAuthStore.getState().tokens).toEqual({ accessToken: 'a-new', refreshToken: 'r-new' })
    expect(useAuthStore.getState().status).toBe('authenticated')
  })

  it('shares one refresh between concurrent 401s', async () => {
    let refreshes = 0
    server.use(
      http.post('*/api/Auth/refresh', () => {
        refreshes += 1
        return HttpResponse.json({
          success: true,
          data: { accesstoken: 'a-new', refreshToken: 'r-new' },
          error: null,
          statusCode: 200,
        })
      }),
    )
    secureEndpoint(() => 'a-new')
    await signIn()

    await expect(
      Promise.all([apiClient.get('/secure'), apiClient.get('/secure'), apiClient.get('/secure')]),
    ).resolves.toEqual(['ok', 'ok', 'ok'])
    expect(refreshes).toBe(1)
  })

  it('works against the mock API (rotation: the old refresh token is revoked)', async () => {
    const { issueTokens } = await import('@/mocks/utils')
    const first = issueTokens('u-admin')
    // Only a token issued by the mock refresh endpoint is accepted.
    secureEndpoint(() => {
      const token = useAuthStore.getState().tokens?.accessToken
      return token?.startsWith('mock-access.') ? token : undefined
    })
    await signIn(first.refreshToken)

    await expect(apiClient.get('/secure')).resolves.toBe('ok')
    const rotated = useAuthStore.getState().tokens
    expect(rotated?.accessToken).toMatch(/^mock-access\.u-admin\./)
    expect(rotated?.refreshToken).not.toBe(first.refreshToken)

    // Reusing the old refresh token is rejected.
    useAuthStore.setState({ tokens: { accessToken: 'a-old', refreshToken: first.refreshToken } })
    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(useAuthStore.getState().tokens).toBeNull()
  })

  it('ends the session when the refresh token is rejected', async () => {
    server.use(
      http.post('*/api/Auth/refresh', () =>
        HttpResponse.json(
          {
            success: false,
            data: null,
            error: { code: 'Auth.InvalidRefreshToken', message: 'x', details: null },
            statusCode: 401,
          },
          { status: 401 },
        ),
      ),
    )
    const calls = secureEndpoint(() => 'never')
    await signIn()

    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(calls()).toBe(1)
    expect(useAuthStore.getState()).toMatchObject({ tokens: null, user: null })
  })

  it('does not refresh twice when the replayed request is still 401', async () => {
    let refreshes = 0
    server.use(
      http.post('*/api/Auth/refresh', () => {
        refreshes += 1
        return HttpResponse.json({
          success: true,
          data: { accesstoken: 'a-new', refreshToken: 'r-new' },
          error: null,
          statusCode: 200,
        })
      }),
    )
    const calls = secureEndpoint(() => 'never')
    await signIn()

    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(refreshes).toBe(1)
    expect(calls()).toBe(2)
  })
})

describe('signOut', () => {
  it('clears the session and revokes the refresh token', async () => {
    let body: unknown
    server.use(
      http.post('*/api/Auth/logout', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: true, error: null, statusCode: 200 })
      }),
    )
    useAuthStore.setState({
      tokens: { accessToken: 'a', refreshToken: 'r' },
      user: toAuthUser(userInfo),
    })
    await initializeSession()

    await signOut()
    expect(body).toEqual({ refreshToken: 'r' })
    expect(useAuthStore.getState()).toMatchObject({ tokens: null, user: null })
  })

  it('clears the session even when the logout request fails', async () => {
    server.use(http.post('*/api/Auth/logout', () => HttpResponse.error()))
    useAuthStore.setState({
      tokens: { accessToken: 'a', refreshToken: 'r' },
      user: toAuthUser(userInfo),
    })
    await initializeSession()

    await expect(signOut()).resolves.toBeUndefined()
    expect(useAuthStore.getState().tokens).toBeNull()
  })
})

import { http } from 'msw'
import type { LoginRequest, RefreshTokenRequest } from '@/features/auth'
import { accounts, toUserInfo } from '../db'
import {
  apiUrl,
  delay,
  fail,
  issueTokens,
  ok,
  readRefreshToken,
  revokeRefreshToken,
  validationFailed,
} from '../utils'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Mirrors `POST /api/Auth/login|refresh|logout` (see docs/api/FE_AUTH_API_RESPONSE.md). */
export const authHandlers = [
  http.post<never, Partial<LoginRequest>>(apiUrl('/Auth/login'), async ({ request }) => {
    await delay(500)
    const { email = '', password = '' } = await request.json()

    const details: Record<string, string[]> = {}
    if (!email.trim()) details.Email = ['Email không được để trống.']
    else if (!EMAIL_PATTERN.test(email.trim())) details.Email = ['Email không đúng định dạng.']
    if (!password) details.Password = ['Mật khẩu không được để trống.']
    else if (password.length < 8) details.Password = ['Mật khẩu phải có ít nhất 8 ký tự.']
    if (Object.keys(details).length > 0) return validationFailed(details)

    const account = accounts.find((a) => a.email === email.trim().toLowerCase())
    if (!account || account.password !== password) {
      return fail(401, 'Auth.InvalidCredentials', 'Email hoặc mật khẩu không đúng.')
    }
    return ok({ ...issueTokens(account.userId), userInfo: toUserInfo(account) })
  }),

  /** Rotation: the token used is revoked, a reused token is rejected. */
  http.post<never, Partial<RefreshTokenRequest>>(apiUrl('/Auth/refresh'), async ({ request }) => {
    await delay(200)
    const { refreshToken } = await request.json()
    if (!refreshToken) {
      return validationFailed({ RefreshToken: ['Refresh token không được để trống.'] })
    }
    const account = readRefreshToken(refreshToken)
    revokeRefreshToken(refreshToken)
    if (!account) {
      return fail(401, 'Auth.InvalidRefreshToken', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.')
    }
    if (account.isLocked) return fail(403, 'Auth.UserLocked', 'Tài khoản đã bị khóa.')
    return ok(issueTokens(account.userId))
  }),

  /** Always succeeds, even for an unknown or already revoked token. */
  http.post<never, Partial<RefreshTokenRequest>>(apiUrl('/Auth/logout'), async ({ request }) => {
    await delay(200)
    const { refreshToken } = await request.json()
    if (!refreshToken) {
      return validationFailed({ RefreshToken: ['Refresh token không được để trống.'] })
    }
    revokeRefreshToken(refreshToken)
    return ok(true)
  }),
]

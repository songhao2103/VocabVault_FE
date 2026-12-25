import { http } from 'msw'
import type { LoginRequest, RefreshTokenRequest, RegisterRequest } from '@/features/auth'
import { accounts, toUserInfo, type MockAccount } from '../db'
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

/** Mirrors `POST /api/Auth/register|login|refresh|logout` (see docs/api/FE_AUTH_API_RESPONSE.md). */
export const authHandlers = [
  /** The new account lives in memory only: it is gone after a page reload. */
  http.post<never, Partial<RegisterRequest>>(apiUrl('/Auth/register'), async ({ request }) => {
    await delay(500)
    const body = await request.json()
    const { password = '', confirmPassword = '' } = body
    const email = (body.email ?? '').trim().toLowerCase()
    const userName = (body.userName ?? '').trim()

    const details: Record<string, string[]> = {}
    if (!email) details.Email = ['Email không được để trống.']
    else if (!EMAIL_PATTERN.test(email) || email.length > 255) {
      details.Email = ['Email không đúng định dạng.']
    }
    if (!userName) details.UserName = ['Tên không được để trống.']
    else if (userName.length > 150) details.UserName = ['Tên tối đa 150 ký tự.']
    if (password.length < 8) details.Password = ['Mật khẩu phải có ít nhất 8 ký tự.']
    if (confirmPassword !== password) details.ConfirmPassword = ['Mật khẩu nhập lại không khớp.']
    if (Object.keys(details).length > 0) return validationFailed(details)

    if (accounts.some((a) => a.email === email)) {
      return fail(409, 'Auth.EmailAlreadyExists', 'Email đã được đăng ký.')
    }
    const account: MockAccount = {
      userId: `u-${crypto.randomUUID()}`,
      userName,
      email,
      password,
      roleId: 'r-viewer',
      permissions: [],
    }
    accounts.push(account)
    return ok({ ...issueTokens(account.userId), userInfo: toUserInfo(account) })
  }),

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

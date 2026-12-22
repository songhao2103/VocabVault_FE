import { HttpResponse, type DefaultBodyType, type StrictRequest } from 'msw'
import { env } from '@/lib/env'
import { accounts, effectivePermissions, type MockAccount } from './db'

/** Matches the API base on any origin: "/api" → "*\/api/<path>". */
export function apiUrl(path: string): string {
  const base = env.apiBaseUrl.replace(/\/+$/, '')
  return `${base.startsWith('/') ? '*' : ''}${base}${path}`
}

/** Same as the backend's dev setting, so the refresh flow is exercised in dev. */
export const ACCESS_TOKEN_TTL_SECONDS = 10 * 60
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

/**
 * Self-describing fake tokens (survive page reloads, unlike server sessions):
 * `mock-access.<userId>.<expiresAt>` and `mock-refresh.<userId>.<expiresAt>.<nonce>`.
 */
export function issueTokens(userId: string) {
  const now = Date.now()
  return {
    accesstoken: `mock-access.${userId}.${now + ACCESS_TOKEN_TTL_SECONDS * 1000}`,
    refreshToken: `mock-refresh.${userId}.${now + REFRESH_TOKEN_TTL_SECONDS * 1000}.${crypto.randomUUID()}`,
  }
}

/** Refresh tokens already used (rotation) or logged out. Resets on page reload. */
const revokedRefreshTokens = new Set<string>()

export function revokeRefreshToken(token: string): void {
  revokedRefreshTokens.add(token)
}

/** The account a refresh token belongs to, or null if it is malformed, expired or revoked. */
export function readRefreshToken(token: string): MockAccount | null {
  const [kind, userId, expiresAt] = token.split('.')
  if (kind !== 'mock-refresh' || revokedRefreshTokens.has(token)) return null
  if (!(Number(expiresAt) > Date.now())) return null
  return accounts.find((a) => a.userId === userId) ?? null
}

/** `ApiResponse<T>` success envelope. */
export function ok<T>(data: T, status = 200) {
  return HttpResponse.json({ success: true, data, error: null, statusCode: status }, { status })
}

/** `ApiResponse` failure envelope (errors produced by the backend's `Result`). */
export function fail(
  status: number,
  code: string,
  message: string,
  details: Record<string, string[]> | null = null,
) {
  return HttpResponse.json(
    { success: false, data: null, error: { code, message, details }, statusCode: status },
    { status },
  )
}

/** `Validation.Failed` envelope; `details` keys are C# property names. */
export function validationFailed(details: Record<string, string[]>) {
  return fail(400, 'Validation.Failed', 'Dữ liệu không hợp lệ', details)
}

/**
 * ASP.NET Core ProblemDetails. The real API's auth middleware has no custom
 * handler yet, so 401/403 are mocked in this (non-envelope) shape on purpose.
 */
export function problem(status: number, title: string, extra: Record<string, unknown> = {}) {
  return HttpResponse.json(
    {
      type: `https://httpstatuses.io/${status}`,
      title,
      status,
      traceId: `00-${crypto.randomUUID().replace(/-/g, '')}-01`,
      ...extra,
    },
    { status },
  )
}

/** ASP.NET Core ValidationProblemDetails (PascalCase keys, as the framework emits). */
export function validationProblem(errors: Record<string, string[]>) {
  return problem(400, 'One or more validation errors occurred.', { errors })
}

type AuthResult = { account: MockAccount; permissions: Set<string> } | { response: Response }

/** Validates the bearer token; optionally checks a permission (server-side authorization). */
export function authorize(
  request: StrictRequest<DefaultBodyType> | Request,
  permission?: string,
): AuthResult {
  const header = request.headers.get('Authorization') ?? ''
  const [kind, userId, expiresAt] = header.replace(/^Bearer\s+/i, '').split('.')
  const account = accounts.find((a) => a.userId === userId)
  if (kind !== 'mock-access' || !account || Number(expiresAt) < Date.now()) {
    return { response: problem(401, 'Unauthorized') }
  }
  const permissions = effectivePermissions(account)
  if (permission && !permissions.has('*') && !permissions.has(permission)) {
    return { response: problem(403, 'Forbidden', { detail: `Thiếu quyền ${permission}` }) }
  }
  return { account, permissions }
}

export const delay = (ms = 300) =>
  new Promise((resolve) => setTimeout(resolve, env.isTest ? 0 : ms))

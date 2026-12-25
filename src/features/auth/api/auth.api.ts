import { apiClient } from '@/services'
import type {
  GoogleLoginRequest,
  LoginRequest,
  LoginResponse,
  MyPermissionDto,
  RefreshTokenRequest,
  RegisterRequest,
  TokenPairDto,
} from '../types'
import { AUTH_ENDPOINTS } from './auth.endpoints'

/**
 * Register, login (password or Google), refresh and logout are anonymous: never send a (possibly stale) bearer
 * token, and never try to refresh on their 401 (that would loop).
 */
const ANONYMOUS = { skipAuth: true, skipAuthRefresh: true } as const

export const authApi = {
  register: (payload: RegisterRequest) =>
    apiClient.post<LoginResponse, RegisterRequest>(AUTH_ENDPOINTS.register, payload, ANONYMOUS),

  login: (payload: LoginRequest) =>
    apiClient.post<LoginResponse, LoginRequest>(AUTH_ENDPOINTS.login, payload, ANONYMOUS),

  /** `idToken` is the Google ID token (`credential`), not an access token or auth code. */
  google: (idToken: string) =>
    apiClient.post<LoginResponse, GoogleLoginRequest>(
      AUTH_ENDPOINTS.google,
      { idToken },
      ANONYMOUS,
    ),

  /** Single use: the server revokes `refreshToken` and returns a new pair. */
  refresh: (refreshToken: string) =>
    apiClient.post<TokenPairDto, RefreshTokenRequest>(
      AUTH_ENDPOINTS.refresh,
      { refreshToken },
      ANONYMOUS,
    ),

  logout: (refreshToken: string) =>
    apiClient.post<boolean, RefreshTokenRequest>(
      AUTH_ENDPOINTS.logout,
      { refreshToken },
      ANONYMOUS,
    ),

  /** The server reads the user from the token: no userId. */
  myPermissions: (signal?: AbortSignal) =>
    apiClient.get<MyPermissionDto[]>(AUTH_ENDPOINTS.myPermissions, { signal }),
}

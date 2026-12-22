import type { InternalAxiosRequestConfig } from 'axios'
import { getAuthHandlers } from '../api/auth-bridge'
import { refreshAccessTokenOnce } from './refresh-coordinator'

/**
 * Attaches `Authorization: Bearer <token>` unless the request opts out.
 * If the token is known to be expired, refreshes first (shared with the 401 flow).
 */
export async function authRequestInterceptor(config: InternalAxiosRequestConfig) {
  if (config.skipAuth) return config
  const handlers = getAuthHandlers()
  let token = handlers.getAccessToken()
  if (token && !config.skipAuthRefresh && handlers.isAccessTokenExpired?.()) {
    token = (await refreshAccessTokenOnce()) ?? token
  }
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
}

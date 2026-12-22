import { isAxiosError, type AxiosInstance } from 'axios'
import { getAuthHandlers } from '../api/auth-bridge'
import { refreshAccessTokenOnce } from './refresh-coordinator'

/**
 * On 401: refresh the token (single-flight, so concurrent 401s wait for the
 * same refresh), then replay the request once. If refreshing fails, the
 * session is ended.
 */
export function createRefreshTokenInterceptor(instance: AxiosInstance) {
  return async (error: unknown) => {
    if (!isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      throw error
    }
    const original = error.config
    if (original.skipAuth || original.skipAuthRefresh || original._retried) {
      throw error
    }

    const token = await refreshAccessTokenOnce()
    if (!token) {
      getAuthHandlers().onSessionExpired()
      throw error
    }

    original._retried = true
    original.headers.set('Authorization', `Bearer ${token}`)
    return instance.request(original)
  }
}

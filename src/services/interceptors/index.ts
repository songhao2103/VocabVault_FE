import type { AxiosInstance } from 'axios'
import { toAppError } from '../api/error-mapper'
import { authRequestInterceptor } from './auth.interceptor'
import { businessErrorInterceptor } from './business-error.interceptor'
import { createRefreshTokenInterceptor } from './refresh-token.interceptor'

/** Order matters: refresh/replay happens before errors are normalized. */
export function setupInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use(authRequestInterceptor)
  instance.interceptors.response.use(businessErrorInterceptor)
  instance.interceptors.response.use(undefined, createRefreshTokenInterceptor(instance))
  instance.interceptors.response.use(undefined, (error: unknown) =>
    Promise.reject(toAppError(error)),
  )
}

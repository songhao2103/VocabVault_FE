import { useMutation } from '@tanstack/react-query'
import { AppError, isAppErrorKind } from '@/services'
import { authApi } from '../api/auth.api'
import { toAuthTokens, toAuthUser } from '../mappers'
import { signOut, startSession } from '../session'
import type { LoginRequest } from '../types'

const INVALID_CREDENTIALS_MESSAGE = 'Email hoặc mật khẩu không đúng.'

export function useLogin() {
  return useMutation({
    mutationFn: async (payload: LoginRequest) => {
      try {
        const response = await authApi.login(payload)
        startSession(toAuthTokens(response), toAuthUser(response.userInfo))
      } catch (error) {
        // On the login screen a 401 means bad credentials, not an expired session.
        if (isAppErrorKind(error, 'unauthorized')) {
          throw new AppError({
            kind: 'unauthorized',
            status: error.status,
            code: error.code,
            message: INVALID_CREDENTIALS_MESSAGE,
            cause: error,
          })
        }
        throw error
      }
    },
    // The login form shows errors inline.
    meta: { silent: true },
  })
}

/** Ends the session locally, then revokes the refresh token (`POST /api/Auth/logout`). */
export function useLogout() {
  return useMutation({
    mutationFn: signOut,
    meta: { silent: true },
  })
}

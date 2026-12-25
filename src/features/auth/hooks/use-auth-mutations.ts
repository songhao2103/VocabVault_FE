import { useMutation } from '@tanstack/react-query'
import { AppError, isAppError, isAppErrorKind } from '@/services'
import { authApi } from '../api/auth.api'
import { toAuthTokens, toAuthUser } from '../mappers'
import { signOut, startSession } from '../session'
import type { LoginRequest, RegisterRequest } from '../types'

const INVALID_CREDENTIALS_MESSAGE = 'Email hoặc mật khẩu không đúng.'
/** Register errors about the email itself, shown on the email field. */
const REGISTER_EMAIL_ERRORS: Record<string, string> = {
  'Auth.EmailAlreadyExists': 'Email đã được đăng ký.',
  'Auth.InvalidEmail': 'Email không hợp lệ.',
}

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

/** Creates an account; the server signs it in right away (same response as login). */
export function useRegister() {
  return useMutation({
    mutationFn: async (payload: RegisterRequest) => {
      try {
        const response = await authApi.register(payload)
        startSession(toAuthTokens(response), toAuthUser(response.userInfo))
      } catch (error) {
        const emailError =
          isAppError(error) && error.code ? REGISTER_EMAIL_ERRORS[error.code] : undefined
        if (isAppError(error) && emailError) {
          throw new AppError({
            kind: 'validation',
            status: error.status,
            code: error.code,
            message: emailError,
            fieldErrors: { email: [emailError] },
            cause: error,
          })
        }
        throw error
      }
    },
    // The register form shows errors inline.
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

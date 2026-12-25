import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { useState } from 'react'
import { AppAlert } from '@/components/common'
import { useTheme } from '@/hooks/use-theme'
import { env } from '@/lib/env'
import { getErrorMessage } from '@/services'
import { useGoogleLogin } from '../hooks/use-auth-mutations'

interface GoogleSignInProps {
  /** Button wording; both variants sign in and create the account when needed. */
  text: 'signin_with' | 'signup_with'
}

/**
 * "Hoặc" divider + Google button. Google's script is only loaded on the pages rendering this.
 * Hidden without `VITE_GOOGLE_CLIENT_ID` (a hint replaces it in development).
 */
export function GoogleSignIn({ text }: GoogleSignInProps) {
  const googleLogin = useGoogleLogin()
  const { resolvedTheme } = useTheme()
  /** Failure on Google's side (script blocked, no credential), before our API is called. */
  const [googleError, setGoogleError] = useState<string | null>(null)

  if (!env.googleClientId) {
    return env.isDevelopment ? (
      <AppAlert variant="warning">
        Chưa cấu hình VITE_GOOGLE_CLIENT_ID nên nút đăng nhập Google bị ẩn.
      </AppAlert>
    ) : null
  }

  const errorMessage =
    googleError ?? (googleLogin.error ? getErrorMessage(googleLogin.error) : null)

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        Hoặc
        <span className="h-px flex-1 bg-border" />
      </div>
      {errorMessage && <AppAlert variant="error">{errorMessage}</AppAlert>}
      {/* Light color scheme: otherwise browsers paint a white box behind Google's iframe in dark mode. */}
      <div
        className="flex min-h-10 justify-center scheme-light aria-busy:pointer-events-none aria-busy:opacity-50"
        aria-busy={googleLogin.isPending}
      >
        <GoogleOAuthProvider
          clientId={env.googleClientId}
          locale="vi"
          onScriptLoadError={() =>
            setGoogleError('Không tải được đăng nhập Google. Vui lòng kiểm tra kết nối mạng.')
          }
        >
          <GoogleLogin
            text={text}
            theme={resolvedTheme === 'dark' ? 'filled_black' : 'outline'}
            onSuccess={({ credential }) => {
              if (!credential || googleLogin.isPending) return
              setGoogleError(null)
              googleLogin.mutate(credential)
            }}
            onError={() =>
              setGoogleError('Đăng nhập bằng Google không thành công. Vui lòng thử lại.')
            }
          />
        </GoogleOAuthProvider>
      </div>
    </div>
  )
}

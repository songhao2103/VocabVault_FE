import { z } from 'zod'

const booleanString = z
  .enum(['true', 'false', ''])
  .optional()
  .transform((value) => value === 'true')

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('ERP'),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_API_BASE_URL: z.string().min(1).default('/api'),
  VITE_API_TIMEOUT: z.coerce.number().int().positive().default(30_000),
  /** Public OAuth Client ID. Empty: Google sign-in is hidden. */
  VITE_GOOGLE_CLIENT_ID: z.string().trim().default(''),
  VITE_ENABLE_MOCK_API: booleanString,
  VITE_ENABLE_QUERY_DEVTOOLS: booleanString,
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  // Fail fast: a misconfigured environment should never reach users silently.
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`)
}

/** Typed, validated environment. Never read `import.meta.env` elsewhere. */
export const env = {
  appName: parsed.data.VITE_APP_NAME,
  appEnv: parsed.data.VITE_APP_ENV,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL,
  apiTimeout: parsed.data.VITE_API_TIMEOUT,
  googleClientId: parsed.data.VITE_GOOGLE_CLIENT_ID,
  enableMockApi: parsed.data.VITE_ENABLE_MOCK_API,
  enableQueryDevtools: parsed.data.VITE_ENABLE_QUERY_DEVTOOLS,
  isDevelopment: parsed.data.VITE_APP_ENV === 'development',
  isStaging: parsed.data.VITE_APP_ENV === 'staging',
  isProduction: parsed.data.VITE_APP_ENV === 'production',
  isTest: import.meta.env.MODE === 'test',
} as const

export type AppEnv = typeof env

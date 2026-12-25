/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production'
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
  readonly VITE_ENABLE_MOCK_API: string
  readonly VITE_ENABLE_QUERY_DEVTOOLS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

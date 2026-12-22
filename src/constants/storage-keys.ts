/** All persisted keys live here to avoid collisions between stores. */
const PREFIX = 'erp'

export const STORAGE_KEYS = {
  auth: `${PREFIX}.auth`,
  appConfig: `${PREFIX}.app-config`,
  ui: `${PREFIX}.ui`,
} as const

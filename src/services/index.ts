export { apiClient, type RequestOptions } from './api/api-client'
export {
  configureApiContract,
  defaultApiContract,
  getApiContract,
  type ApiContract,
} from './api/api-contract'
export { registerAuthHandlers, type AuthHandlers } from './api/auth-bridge'
export { DEFAULT_ERROR_MESSAGES } from './api/error-messages'
export { getErrorMessage, toAppError } from './api/error-mapper'
export { httpClient } from './api/http-client'
export { createResourceService, type ResourceService } from './api/resource-service'
export * from './types'

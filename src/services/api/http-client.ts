import axios from 'axios'
import { env } from '@/lib/env'
import { toQueryString, type QueryParams } from '@/utils/url'
import { setupInterceptors } from '../interceptors'

/**
 * The single Axios instance of the application.
 * Features must never create their own instance or call axios directly:
 * use `apiClient` / `createResourceService` instead.
 */
export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  paramsSerializer: { serialize: (params: QueryParams) => toQueryString(params) },
})

setupInterceptors(httpClient)

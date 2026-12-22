import type { AxiosRequestConfig } from 'axios'
import type { z } from 'zod'
import { getFileNameFromContentDisposition } from '@/utils/file'
import type { QueryParams } from '@/utils/url'
import { AppError } from '../types/app-error'
import { getApiContract } from './api-contract'
import { httpClient } from './http-client'

export interface RequestOptions<T = unknown> extends Pick<
  AxiosRequestConfig,
  'headers' | 'timeout' | 'onUploadProgress' | 'skipAuth' | 'skipAuthRefresh'
> {
  params?: QueryParams
  /** Pass TanStack Query's `signal` to make the request cancellable. */
  signal?: AbortSignal
  /** Optional runtime validation of the unwrapped payload. */
  schema?: z.ZodType<T>
}

function parsePayload<T>(payload: unknown, schema: z.ZodType<T> | undefined): T {
  if (!schema) return payload as T
  const result = schema.safeParse(payload)
  if (!result.success) {
    throw new AppError({
      kind: 'unknown',
      message: 'Dữ liệu trả về từ máy chủ không đúng định dạng.',
      cause: result.error,
    })
  }
  return result.data
}

async function request<T>(config: AxiosRequestConfig, schema?: z.ZodType<T>): Promise<T> {
  const response = await httpClient.request<unknown>(config)
  return parsePayload(getApiContract().unwrap(response.data), schema)
}

function toConfig<T>(
  method: AxiosRequestConfig['method'],
  url: string,
  { schema: _schema, ...options }: RequestOptions<T> = {},
  data?: unknown,
): AxiosRequestConfig {
  return { method, url, data, ...options }
}

/**
 * Typed HTTP helpers. Return the *unwrapped* payload (envelope removed by the
 * API contract). Throws `AppError` only.
 */
export const apiClient = {
  get: <T>(url: string, options?: RequestOptions<T>) =>
    request<T>(toConfig('GET', url, options), options?.schema),

  post: <T, TBody = unknown>(url: string, body?: TBody, options?: RequestOptions<T>) =>
    request<T>(toConfig('POST', url, options, body), options?.schema),

  put: <T, TBody = unknown>(url: string, body?: TBody, options?: RequestOptions<T>) =>
    request<T>(toConfig('PUT', url, options, body), options?.schema),

  patch: <T, TBody = unknown>(url: string, body?: TBody, options?: RequestOptions<T>) =>
    request<T>(toConfig('PATCH', url, options, body), options?.schema),

  delete: <T = void>(url: string, options?: RequestOptions<T>) =>
    request<T>(toConfig('DELETE', url, options), options?.schema),

  /** multipart/form-data upload. */
  upload: <T>(url: string, formData: FormData, options?: RequestOptions<T>) =>
    request<T>(
      toConfig(
        'POST',
        url,
        { ...options, headers: { ...options?.headers, 'Content-Type': 'multipart/form-data' } },
        formData,
      ),
      options?.schema,
    ),

  /** Downloads a file; returns the blob and the server-provided file name. */
  async download(url: string, options?: Omit<RequestOptions, 'schema'>) {
    const response = await httpClient.request<Blob>({
      ...toConfig('GET', url, options),
      responseType: 'blob',
    })
    const disposition = response.headers['content-disposition']
    return {
      blob: response.data,
      fileName: getFileNameFromContentDisposition(
        typeof disposition === 'string' ? disposition : null,
      ),
    }
  },
}

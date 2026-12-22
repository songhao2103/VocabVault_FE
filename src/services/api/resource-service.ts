import type { ID } from '@/types/common'
import { buildUrl, joinUrl } from '@/utils/url'
import type { ListParams, PagedResult } from '../types/api.types'
import { apiClient } from './api-client'
import { getApiContract } from './api-contract'

interface CallOptions {
  signal?: AbortSignal
}

/**
 * Generic REST service for a resource (`GET /users`, `GET /users/:id`,
 * `POST /users`, `PUT /users/:id`, `DELETE /users/:id`).
 * Features extend the returned object with custom endpoints when needed.
 */
export function createResourceService<
  TEntity,
  TCreate = Partial<TEntity>,
  TUpdate = TCreate,
  TFilters extends object = Record<string, unknown>,
>(endpoint: string) {
  const contract = () => getApiContract()
  const itemUrl = (id: ID) => buildUrl(joinUrl(endpoint, ':id'), { id })

  return {
    endpoint,

    async list(
      params: ListParams<TFilters>,
      { signal }: CallOptions = {},
    ): Promise<PagedResult<TEntity>> {
      const body = await apiClient.get<unknown>(endpoint, {
        params: contract().serializeListParams(params),
        signal,
      })
      return contract().toPagedResult<TEntity>(body, params)
    },

    getById: (id: ID, { signal }: CallOptions = {}) =>
      apiClient.get<TEntity>(itemUrl(id), { signal }),

    create: (payload: TCreate) => apiClient.post<TEntity, TCreate>(endpoint, payload),

    update: (id: ID, payload: TUpdate) => apiClient.put<TEntity, TUpdate>(itemUrl(id), payload),

    remove: (id: ID) => apiClient.delete<void>(itemUrl(id)),
  }
}

export type ResourceService<TEntity, TCreate = Partial<TEntity>, TUpdate = TCreate> = ReturnType<
  typeof createResourceService<TEntity, TCreate, TUpdate>
>

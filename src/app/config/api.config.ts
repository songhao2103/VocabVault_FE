import { configureApiContract, defaultApiContract } from '@/services'

/**
 * Adapt the API layer to the real backend here.
 * The default contract (services/api/api-contract.ts) already handles the
 * VocabVault `ApiResponse<T>` envelope (see docs/api/FE_AUTH_API_RESPONSE.md):
 *   success → `{ success: true, data, error: null, statusCode }` (unwrapped to `data`)
 *   failure → `{ success: false, error: { code, message, details }, statusCode }`
 * plus ProblemDetails / empty bodies for 401/403 sent by the auth middleware.
 *
 * Paging (`PagedList<T>` of the backend):
 *   request  → `?pageIndex=1&pageSize=20&search=..&sortBy=text&sortDirection=asc&<filters>`
 *   response → `{ items, pageIndex, pageSize, totalCount, totalPages }`, `pageIndex` is 1-based
 *   (the default contract reads `pageIndex` as 0-based, hence the override).
 */
export function configureApi() {
  configureApiContract({
    serializeListParams({ page, pageSize, search, sort, filters }) {
      const { page: _page, ...params } = defaultApiContract.serializeListParams({
        page,
        pageSize,
        search,
        filters,
      })
      const firstSort = sort?.[0]
      return {
        ...params,
        pageIndex: page,
        sortBy: firstSort?.field,
        sortDirection: firstSort?.direction,
      }
    },

    toPagedResult<T>(
      body: unknown,
      request?: Parameters<typeof defaultApiContract.toPagedResult>[1],
    ) {
      const result = defaultApiContract.toPagedResult<T>(body, request)
      const pageIndex =
        typeof body === 'object' && body !== null && 'pageIndex' in body
          ? (body as { pageIndex: unknown }).pageIndex
          : undefined
      return typeof pageIndex === 'number' ? { ...result, page: pageIndex } : result
    },
  })
}

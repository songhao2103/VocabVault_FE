import type { SortItem } from '@/types/common'

/** Normalized error categories. UI decides how to react based on `kind`. */
export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation'
  | 'business'
  | 'server'
  | 'unknown'

/** Field path → messages. Paths are normalized to camelCase dot paths ("address.city"). */
export type FieldErrors = Record<string, string[]>

/** Paged list returned by every list endpoint after normalization. */
export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

/** Standard list request. Serialized to query params by the API contract. */
export interface ListParams<TFilters extends object = Record<string, unknown>> {
  /** 1-based page index. */
  page: number
  pageSize: number
  search?: string
  sort?: SortItem[]
  filters?: TFilters
}

/** Params for cursor-free infinite lists (page is driven by the query). */
export type InfiniteListParams<TFilters extends object = Record<string, unknown>> = Omit<
  ListParams<TFilters>,
  'page'
>

/** Parsed error payload produced by the contract's `parseError`. */
export interface ParsedErrorBody {
  message?: string
  code?: string
  fieldErrors?: FieldErrors
  traceId?: string
  /** HTTP status reported inside the body (`ApiResponse.statusCode`), if any. */
  status?: number
}

// ---------------------------------------------------------------------------
// Backend envelope (ApiResponse<T>), see docs/api/FE_AUTH_API_RESPONSE.md
// ---------------------------------------------------------------------------

/** `error` of a failed `ApiResponse`. */
export interface ApiErrorPayload {
  /** Stable code to branch on (e.g. "Validation.Failed"). Never branch on `message`. */
  code: string
  message: string
  /** Validation errors keyed by C# property name (`Email`, `Password`, ...). */
  details: Record<string, string[]> | null
}

export interface ApiSuccessResponse<T> {
  success: true
  data: T
  error: null
  statusCode: number
}

export interface ApiFailureResponse {
  success: false
  data: null
  error: ApiErrorPayload
  statusCode: number
}

/** Every response produced by the backend's `Result` mapping. */
export type ApiResponse<T> = ApiSuccessResponse<T> | ApiFailureResponse

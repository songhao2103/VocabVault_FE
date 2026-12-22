import type { QueryParams } from '@/utils/url'
import { toCamelPath } from '@/utils/string'
import type { FieldErrors, ListParams, PagedResult, ParsedErrorBody } from '../types/api.types'

/**
 * API CONTRACT
 *
 * Everything that depends on the backend's response *shape* lives here, so the
 * rest of the app never assumes one. Defaults target ASP.NET Core conventions
 * (ProblemDetails / ValidationProblemDetails, optional `{ success, data }`
 * envelope, common paging field names). Override any part at startup with
 * `configureApiContract()` once the real backend contract is known.
 */
export interface ApiContract {
  /** Extracts the payload from a successful response body (e.g. unwrap `{ data }`). */
  unwrap: (body: unknown) => unknown
  /**
   * Detects a "successful HTTP status but failed business result" envelope
   * (e.g. `{ success: false, message }`). Return parsed error info or `null`.
   */
  detectBusinessError: (body: unknown) => ParsedErrorBody | null
  /** Parses any error response body into message / code / field errors. */
  parseError: (body: unknown) => ParsedErrorBody
  /** Normalizes a list response into `PagedResult`. */
  toPagedResult: <T>(body: unknown, request?: ListParams<object>) => PagedResult<T>
  /** Serializes `ListParams` into query params the backend understands. */
  serializeListParams: (params: ListParams<object>) => QueryParams
}

// ---------------------------------------------------------------------------
// Default implementation
// ---------------------------------------------------------------------------

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function pick<T>(source: UnknownRecord, keys: readonly string[], guard: (v: unknown) => v is T) {
  for (const key of keys) {
    const value = source[key]
    if (guard(value)) return value
  }
  return undefined
}

const isString = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isArray = (v: unknown): v is unknown[] => Array.isArray(v)
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean'

const SUCCESS_FLAG_KEYS = ['success', 'succeeded', 'isSuccess'] as const
const DATA_KEYS = ['data', 'result', 'value'] as const

function hasEnvelope(body: UnknownRecord): boolean {
  return SUCCESS_FLAG_KEYS.some((key) => isBoolean(body[key]))
}

/** Accepts `{ Field: ["msg"] }` (ASP.NET) or `[{ field|propertyName, message|errorMessage }]` (FluentValidation). */
function parseFieldErrors(errors: unknown): FieldErrors | undefined {
  const result: FieldErrors = {}
  if (isRecord(errors)) {
    Object.entries(errors).forEach(([field, messages]) => {
      const list = isArray(messages)
        ? messages.filter(isString)
        : isString(messages)
          ? [messages]
          : []
      if (list.length > 0) result[toCamelPath(field)] = list
    })
  } else if (isArray(errors)) {
    errors.filter(isRecord).forEach((item) => {
      const field = pick(item, ['field', 'propertyName', 'property', 'key'], isString)
      const message = pick(item, ['message', 'errorMessage', 'description'], isString)
      if (field && message) {
        const path = toCamelPath(field)
        result[path] = [...(result[path] ?? []), message]
      }
    })
  }
  return Object.keys(result).length > 0 ? result : undefined
}

export const defaultApiContract: ApiContract = {
  unwrap(body) {
    if (isRecord(body) && hasEnvelope(body)) {
      const key = DATA_KEYS.find((candidate) => candidate in body)
      return key ? body[key] : undefined
    }
    return body
  },

  detectBusinessError(body) {
    if (!isRecord(body) || !hasEnvelope(body)) return null
    const ok = pick(body, SUCCESS_FLAG_KEYS, isBoolean)
    return ok === false ? defaultApiContract.parseError(body) : null
  },

  parseError(body) {
    if (isString(body)) return { message: body }
    if (!isRecord(body)) return {}
    const traceId = pick(body, ['traceId', 'traceIdentifier', 'correlationId'], isString)
    const status = pick(body, ['statusCode', 'status'], isNumber)

    // ApiResponse: { success: false, error: { code, message, details }, statusCode }
    if (isRecord(body.error)) {
      const error = body.error
      return {
        message: pick(error, ['message', 'description', 'detail'], isString),
        code: pick(error, ['code', 'errorCode'], isString),
        fieldErrors: parseFieldErrors(error.details ?? error.errors),
        traceId,
        status,
      }
    }

    // ProblemDetails: { title, detail, status, traceId, errors }
    // Flat envelope:  { message, code|errorCode, errors }
    // (401/403 from the ASP.NET auth middleware may arrive in any of these shapes, or empty.)
    return {
      message: pick(body, ['detail', 'message', 'title', 'error'], isString),
      code: pick(body, ['code', 'errorCode', 'type'], isString),
      fieldErrors: parseFieldErrors(body.errors),
      traceId,
      status,
    }
  },

  toPagedResult<T>(body: unknown, request?: ListParams<object>): PagedResult<T> {
    if (isArray(body)) {
      // Backend returned a plain array: treat as a single page.
      return {
        items: body as T[],
        totalCount: body.length,
        page: 1,
        pageSize: body.length,
        totalPages: 1,
      }
    }
    const source = isRecord(body) ? body : {}
    const items = (pick(source, ['items', 'data', 'results', 'records', 'rows'], isArray) ??
      []) as T[]
    const totalCount =
      pick(source, ['totalCount', 'total', 'totalItems', 'totalRecords', 'count'], isNumber) ??
      items.length
    const pageSize =
      pick(source, ['pageSize', 'perPage', 'limit', 'size'], isNumber) ??
      request?.pageSize ??
      (items.length || 1)
    let page = pick(source, ['page', 'pageNumber', 'currentPage'], isNumber)
    const pageIndex = pick(source, ['pageIndex'], isNumber)
    if (page === undefined && pageIndex !== undefined) page = pageIndex + 1
    return {
      items,
      totalCount,
      pageSize,
      page: page ?? request?.page ?? 1,
      totalPages:
        pick(source, ['totalPages', 'pageCount'], isNumber) ??
        Math.max(1, Math.ceil(totalCount / pageSize)),
    }
  },

  serializeListParams({ page, pageSize, search, sort, filters }) {
    const params: QueryParams = { page, pageSize, search }
    if (sort && sort.length > 0) {
      // "name asc,createdAt desc": friendly to System.Linq.Dynamic.Core / Gridify / Sieve.
      params.orderBy = sort.map((item) => `${item.field} ${item.direction}`).join(',')
    }
    Object.entries(filters ?? {}).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return
      if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        value instanceof Date
      ) {
        params[key] = value
      } else if (Array.isArray(value)) {
        params[key] = value.filter(
          (item): item is string | number | boolean =>
            typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean',
        )
      }
    })
    return params
  },
}

let activeContract: ApiContract = defaultApiContract

/** Override parts of the contract (call once at startup, before any request). */
export function configureApiContract(overrides: Partial<ApiContract>): void {
  activeContract = { ...defaultApiContract, ...overrides }
}

export function getApiContract(): ApiContract {
  return activeContract
}

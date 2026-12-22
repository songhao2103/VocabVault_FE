export type QueryValue = string | number | boolean | null | undefined | Date
export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>

function serialize(value: QueryValue): string | null {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) return value.toISOString()
  return String(value)
}

/** Builds a query string. Arrays repeat the key (`a=1&a=2`) as ASP.NET Core model binding expects. */
export function toQueryString(params: QueryParams): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, raw]) => {
    const values = Array.isArray(raw) ? raw : [raw]
    values.forEach((value: QueryValue) => {
      const serialized = serialize(value)
      if (serialized !== null) search.append(key, serialized)
    })
  })
  return search.toString()
}

/** Replaces `:param` tokens and appends a query string. */
export function buildUrl(
  template: string,
  pathParams: Record<string, string | number> = {},
  query: QueryParams = {},
): string {
  const path = template.replace(/:([a-zA-Z_]\w*)/g, (_, key: string) => {
    const value = pathParams[key]
    if (value === undefined) throw new Error(`Missing path param "${key}" for "${template}"`)
    return encodeURIComponent(String(value))
  })
  const queryString = toQueryString(query)
  return queryString ? `${path}?${queryString}` : path
}

export function joinUrl(...parts: string[]): string {
  return parts
    .filter(Boolean)
    .map((part, index) => (index === 0 ? part.replace(/\/+$/, '') : part.replace(/^\/+|\/+$/g, '')))
    .join('/')
}

/** Only allows same-origin relative paths: protects post-login redirects from open-redirects. */
export function getSafeRedirect(path: string | null | undefined, fallback = '/'): string {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return fallback
  }
  return path
}

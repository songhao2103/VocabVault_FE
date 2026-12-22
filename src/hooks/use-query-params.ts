import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

type ParamValue = string | number | boolean | null | undefined
type ParamParsers<T> = { [K in keyof T]: (raw: string | null) => T[K] }

/** Common parsers for `useQueryParams`. */
export const param = {
  string:
    (fallback = '') =>
    (raw: string | null) =>
      raw ?? fallback,
  number: (fallback: number) => (raw: string | null) => {
    const value = raw === null ? NaN : Number(raw)
    return Number.isFinite(value) ? value : fallback
  },
  boolean:
    (fallback = false) =>
    (raw: string | null) =>
      raw === null ? fallback : raw === 'true',
  enum:
    <T extends string>(values: readonly T[], fallback: T) =>
    (raw: string | null): T =>
      values.includes(raw as T) ? (raw as T) : fallback,
}

/**
 * Typed URL search params. Parsers define both the shape and defaults; values
 * equal to '' / null / undefined are removed from the URL.
 *
 * const [params, setParams] = useQueryParams({ page: param.number(1), q: param.string() })
 */
export function useQueryParams<T extends Record<string, ParamValue>>(parsers: ParamParsers<T>) {
  const [searchParams, setSearchParams] = useSearchParams()

  const values = useMemo(() => {
    const result = {} as T
    for (const key of Object.keys(parsers) as (keyof T & string)[]) {
      result[key] = parsers[key](searchParams.get(key))
    }
    return result
    // parsers are usually inline objects: key list is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const setValues = useCallback(
    (patch: Partial<T>, options: { replace?: boolean } = { replace: true }) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous)
        Object.entries(patch).forEach(([key, value]) => {
          if (value === undefined || value === null || value === '') next.delete(key)
          else next.set(key, String(value))
        })
        return next
      }, options)
    },
    [setSearchParams],
  )

  return [values, setValues] as const
}

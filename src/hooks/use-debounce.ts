import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { debounce, type Debounced } from '@/utils/debounce'

/** Returns `value` after it stopped changing for `delay` ms. */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export interface DebouncedCallback<TArgs extends unknown[]> {
  /** Schedules the call (restarts the timer). */
  run: (...args: TArgs) => void
  cancel: () => void
  /** Runs the pending call now (e.g. on Enter). */
  flush: () => void
  isPending: () => boolean
}

/**
 * Stable debounced callback. Always invokes the latest `callback`, so inline
 * functions are fine. Pending calls are dropped on unmount.
 * @example
 * const search = useDebouncedCallback((q: string) => setQuery(q), 400)
 * <input onChange={(e) => search.run(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search.flush()} />
 */
export function useDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delay = 400,
): DebouncedCallback<TArgs> {
  const callbackRef = useRef(callback)
  const debouncerRef = useRef<Debounced<TArgs> | null>(null)

  useLayoutEffect(() => {
    callbackRef.current = callback
  })

  // Drop the pending call on unmount or when the delay changes.
  useEffect(
    () => () => {
      debouncerRef.current?.cancel()
      debouncerRef.current = null
    },
    [delay],
  )

  const run = useCallback(
    (...args: TArgs) => {
      debouncerRef.current ??= debounce(
        (...latestArgs: TArgs) => callbackRef.current(...latestArgs),
        delay,
      )
      debouncerRef.current(...args)
    },
    [delay],
  )
  const cancel = useCallback(() => debouncerRef.current?.cancel(), [])
  const flush = useCallback(() => debouncerRef.current?.flush(), [])
  const isPending = useCallback(() => debouncerRef.current?.isPending() ?? false, [])

  return useMemo(() => ({ run, cancel, flush, isPending }), [run, cancel, flush, isPending])
}

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

const subscribe = () => () => undefined

/** `true` on the client once rendered (false during SSR/hydration). */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}

/** Returns a function telling whether the component is still mounted (for async callbacks). */
export function useIsMounted(): () => boolean {
  const ref = useRef(false)
  useEffect(() => {
    ref.current = true
    return () => {
      ref.current = false
    }
  }, [])
  return useCallback(() => ref.current, [])
}

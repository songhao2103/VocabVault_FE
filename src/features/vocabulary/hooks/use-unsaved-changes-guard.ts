import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import { useConfirm } from '@/components/common'

/**
 * Asks before leaving the page (in-app navigation or tab close) while `when`
 * is true. Call `allowNavigation()` right before navigating on purpose
 * (after a save or a delete): form state updates are not rendered yet then.
 */
export function useUnsavedChangesGuard(when: boolean) {
  const confirm = useConfirm()
  const whenRef = useRef(when)
  const allowedRef = useRef(false)

  useEffect(() => {
    whenRef.current = when
    if (when) allowedRef.current = false
  }, [when])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      whenRef.current && !allowedRef.current && currentLocation.pathname !== nextLocation.pathname,
  )

  const blockerRef = useRef(blocker)
  useEffect(() => {
    blockerRef.current = blocker
  })

  // Keyed on the state only: one dialog per blocked navigation.
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    void confirm({
      title: 'Rời trang khi chưa lưu?',
      description: 'Các thay đổi chưa lưu sẽ bị mất.',
      confirmText: 'Rời trang',
      cancelText: 'Ở lại',
      variant: 'destructive',
    }).then((leave) => {
      const current = blockerRef.current
      if (current.state !== 'blocked') return
      if (leave) current.proceed()
      else current.reset()
    })
  }, [blocker.state, confirm])

  useEffect(() => {
    if (!when) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [when])

  return {
    allowNavigation: useCallback(() => {
      allowedRef.current = true
    }, []),
  }
}

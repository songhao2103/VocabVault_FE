import { useCallback, useState } from 'react'

/** Open/close state for dialogs, drawers, popovers. */
export function useDisclosure(initial = false) {
  const [isOpen, setIsOpen] = useState(initial)
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((value) => !value), [])
  return { isOpen, open, close, toggle, setIsOpen, onOpenChange: setIsOpen }
}

/** Disclosure that also carries a payload (e.g. the row being edited). */
export function useDisclosureWithData<T>() {
  const [data, setData] = useState<T | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const open = useCallback((payload: T | null = null) => {
    setData(payload)
    setIsOpen(true)
  }, [])
  const close = useCallback(() => setIsOpen(false), [])
  return { isOpen, data, open, close, onOpenChange: setIsOpen }
}

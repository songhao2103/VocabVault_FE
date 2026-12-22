import { useCallback, useRef, useState, type ReactNode } from 'react'
import { AppConfirmDialog, type ConfirmOptions } from './app-confirm-dialog'
import { ConfirmContext, type ConfirmFn } from './confirm-context'

type PendingConfirm = ConfirmOptions & { onConfirm?: () => Promise<unknown> | void }

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<PendingConfirm | null>(null)
  const [open, setOpen] = useState(false)
  const resolverRef = useRef<((value: boolean) => void) | null>(null)

  const settle = (value: boolean) => {
    resolverRef.current?.(value)
    resolverRef.current = null
  }

  const confirm = useCallback<ConfirmFn>((next) => {
    // Resolve a previous, still-open confirmation as cancelled.
    resolverRef.current?.(false)
    setOptions(next)
    setOpen(true)
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve
    })
  }, [])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <AppConfirmDialog
          {...options}
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) settle(false)
          }}
          onConfirm={async () => {
            await options.onConfirm?.()
            settle(true)
          }}
        />
      )}
    </ConfirmContext.Provider>
  )
}

import { createContext, useContext } from 'react'
import type { ConfirmOptions } from './app-confirm-dialog'

export type ConfirmFn = (
  options: ConfirmOptions & { onConfirm?: () => Promise<unknown> | void },
) => Promise<boolean>

export const ConfirmContext = createContext<ConfirmFn | null>(null)

/**
 * Imperative confirmation.
 * @example
 * const confirm = useConfirm()
 * if (await confirm({ title: 'Xoá người dùng?', variant: 'destructive' })) remove(id)
 * // or keep the dialog open with a spinner while the action runs:
 * await confirm({ title: 'Xoá?', variant: 'destructive', onConfirm: () => mutateAsync(id) })
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm must be used within <ConfirmDialogProvider>')
  return confirm
}

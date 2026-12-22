import { AlertTriangle, Info } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { AppButton } from './app-button'

export interface ConfirmOptions {
  title: ReactNode
  description?: ReactNode
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'destructive'
}

export interface AppConfirmDialogProps extends ConfirmOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** May return a promise: the dialog shows a spinner and closes when it resolves. */
  onConfirm: () => void | Promise<unknown>
  onCancel?: () => void
}

/**
 * Controlled confirmation dialog. For imperative usage prefer `useConfirm()`.
 */
export function AppConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  title,
  description,
  confirmText = 'Xác nhận',
  cancelText = 'Huỷ',
  variant = 'default',
}: AppConfirmDialogProps) {
  const [pending, setPending] = useState(false)
  const destructive = variant === 'destructive'
  const Icon = destructive ? AlertTriangle : Info

  const handleConfirm = async () => {
    setPending(true)
    try {
      await onConfirm()
      onOpenChange(false)
    } catch {
      // Keep the dialog open; the caller's mutation is responsible for error feedback.
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        if (!next) onCancel?.()
        onOpenChange(next)
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader className="flex-row items-start gap-3 text-left">
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-full',
              destructive ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary',
            )}
          >
            <Icon className="size-5" />
          </span>
          <div className="grid gap-1.5">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className={cn(!description && 'sr-only')}>
              {description ?? title}
            </DialogDescription>
          </div>
        </DialogHeader>
        <DialogFooter>
          <AppButton
            variant="outline"
            disabled={pending}
            onClick={() => {
              onCancel?.()
              onOpenChange(false)
            }}
          >
            {cancelText}
          </AppButton>
          <AppButton
            variant={destructive ? 'destructive' : 'primary'}
            loading={pending}
            onClick={handleConfirm}
            autoFocus
          >
            {confirmText}
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

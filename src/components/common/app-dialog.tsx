import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const SIZE_CLASS = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  full: 'sm:max-w-[calc(100vw-4rem)] h-[calc(100vh-4rem)]',
} as const

export interface AppDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Optional uncontrolled trigger. */
  trigger?: ReactNode
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: keyof typeof SIZE_CLASS
  hideCloseButton?: boolean
  /** Prevent closing on outside click / Escape (e.g. while submitting). */
  preventClose?: boolean
  className?: string
}

/**
 * @example
 * <AppDialog open={isOpen} onOpenChange={setOpen} title="Thêm người dùng"
 *   footer={<AppButton type="submit" form="user-form">Lưu</AppButton>}>
 *   <UserForm id="user-form" />
 * </AppDialog>
 */
export function AppDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  size = 'md',
  hideCloseButton,
  preventClose,
  className,
}: AppDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (preventClose && !next ? undefined : onOpenChange?.(next))}
    >
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        showCloseButton={!hideCloseButton}
        className={cn('flex max-h-[calc(100vh-2rem)] flex-col', SIZE_CLASS[size], className)}
        onInteractOutside={(event) => preventClose && event.preventDefault()}
        onEscapeKeyDown={(event) => preventClose && event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {/* Always render a description node for a11y (aria-describedby). */}
          <DialogDescription className={cn(!description && 'sr-only')}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-6 min-h-0 flex-1 overflow-y-auto px-6">{children}</div>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

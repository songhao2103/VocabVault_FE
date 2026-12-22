import { Loader2 } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type AppButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type AppButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm' | 'icon-xs'

const VARIANT_MAP = {
  primary: 'default',
  secondary: 'secondary',
  outline: 'outline',
  ghost: 'ghost',
  destructive: 'destructive',
  link: 'link',
} as const satisfies Record<AppButtonVariant, ComponentProps<typeof Button>['variant']>

const SIZE_MAP = {
  xs: 'xs',
  sm: 'sm',
  md: 'default',
  lg: 'lg',
  icon: 'icon',
  'icon-sm': 'icon-sm',
  'icon-xs': 'icon-xs',
} as const satisfies Record<AppButtonSize, ComponentProps<typeof Button>['size']>

export interface AppButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  variant?: AppButtonVariant
  size?: AppButtonSize
  /** Shows a spinner and disables the button. */
  loading?: boolean
  loadingText?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
  /** Render as the child element (e.g. a router <Link>). */
  asChild?: boolean
  children?: ReactNode
}

/**
 * @example
 * <AppButton leftIcon={<Plus />} onClick={open}>Thêm mới</AppButton>
 * <AppButton variant="destructive" loading={mutation.isPending}>Xoá</AppButton>
 * <AppButton asChild variant="link"><Link to="/users">Danh sách</Link></AppButton>
 */
export function AppButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth,
  asChild,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: AppButtonProps) {
  if (asChild) {
    return (
      <Button
        asChild
        variant={VARIANT_MAP[variant]}
        size={SIZE_MAP[size]}
        className={cn(fullWidth && 'w-full', className)}
        {...props}
      >
        {children}
      </Button>
    )
  }

  return (
    <Button
      type={type}
      variant={VARIANT_MAP[variant]}
      size={SIZE_MAP[size]}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : leftIcon}
      {loading && loadingText ? loadingText : children}
      {!loading && rightIcon}
    </Button>
  )
}

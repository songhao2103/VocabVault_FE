import { X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import {
  clampToViewport,
  initialPosition,
  type FloatingWindowPlacement,
  type Point,
} from './floating-window-position'

// ------------------------------------------------------------ window stack
// Open windows, last = front. A window comes to the front when it is opened
// or pressed. z-index stays under tooltips / dropdowns / dialogs (z-50).

const BASE_Z_INDEX = 40
const MAX_Z_INDEX = 49
let stack: string[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const bringToFront = (id: string) => {
  if (stack.at(-1) === id) return
  stack = [...stack.filter((item) => item !== id), id]
  emit()
}
const removeFromStack = (id: string) => {
  stack = stack.filter((item) => item !== id)
  emit()
}
const getStack = () => stack

/** Elements that never start a drag when pressed in the title bar. */
const NO_DRAG = 'button, a, input, textarea, select, [data-no-drag]'

const viewportSize = () => ({ width: window.innerWidth, height: window.innerHeight })

export interface AppFloatingWindowProps {
  /** Controlled open state (omit both for uncontrolled). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  /** Toggles the window on click; also its anchor for the first position. */
  trigger?: ReactNode
  /** Anchor element when there is no `trigger` (no anchor at all: centered). */
  anchorRef?: RefObject<HTMLElement | null>
  /** Where the window first appears relative to the anchor. */
  placement?: FloatingWindowPlacement
  /** Distance from the anchor, in px. */
  offset?: number
  title: ReactNode
  /** Extra controls in the title bar (before the close button). */
  headerActions?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** CSS width (default 24rem, never wider than the viewport). */
  width?: CSSProperties['width']
  /** Drag by the title bar (default true). */
  draggable?: boolean
  /** Close on Escape while focus is inside (default true). */
  closeOnEscape?: boolean
  /** Close when clicking outside (default false: the window stays open). */
  closeOnOutsideClick?: boolean
  /**
   * true (default): every opening starts again at the anchor.
   * false: reopens where the user left it.
   */
  resetPositionOnOpen?: boolean
  className?: string
  bodyClassName?: string
}

/**
 * Non-modal, draggable window (like a desktop window):
 * - opens next to its trigger like a popover, then can be dragged by its title bar;
 * - does not close on outside clicks (configurable), the page stays usable;
 * - several can be open at once; the last pressed one is in front;
 * - stays inside the viewport (window resize, content growth).
 * Rendered in a portal but inside the React tree, so contexts (forms...) work.
 *
 * @example
 * <AppFloatingWindow title="Hỏi AI" trigger={<AppButton>Hỏi</AppButton>} placement="bottom-end">
 *   <Chat />
 * </AppFloatingWindow>
 */
export function AppFloatingWindow({
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  trigger,
  anchorRef,
  placement = 'bottom-start',
  offset = 4,
  title,
  headerActions,
  children,
  footer,
  width = '24rem',
  draggable = true,
  closeOnEscape = true,
  closeOnOutsideClick = false,
  resetPositionOnOpen = true,
  className,
  bodyClassName,
}: AppFloatingWindowProps) {
  const id = useId()
  const titleId = `${id}-title`
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )

  const triggerRef = useRef<HTMLSpanElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Point | null>(null)
  const drag = useRef<{ pointerId: number; start: Point; origin: Point } | null>(null)
  const [dragging, setDragging] = useState(false)
  const order = useSyncExternalStore(subscribe, getStack, getStack)
  const zIndex = Math.min(BASE_Z_INDEX + Math.max(order.indexOf(id), 0), MAX_Z_INDEX)

  // Opening: register in the stack, place next to the anchor (measured first, hidden).
  useLayoutEffect(() => {
    if (!open) return
    bringToFront(id)
    const element = windowRef.current
    if (!element) return
    setPosition((previous) => {
      if (previous && !resetPositionOnOpen) {
        return clampToViewport(previous, element.getBoundingClientRect(), viewportSize())
      }
      const anchor = (anchorRef?.current ?? triggerRef.current)?.getBoundingClientRect() ?? null
      return initialPosition(
        anchor,
        element.getBoundingClientRect(),
        viewportSize(),
        placement,
        offset,
      )
    })
    element.focus({ preventScroll: true })
    return () => removeFromStack(id)
    // Placement is decided once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, id])

  // Stay inside the viewport when it shrinks or when the content grows.
  useEffect(() => {
    const element = windowRef.current
    if (!open || !element) return
    const keepInside = () =>
      setPosition((previous) =>
        previous
          ? clampToViewport(previous, element.getBoundingClientRect(), viewportSize())
          : previous,
      )
    const observer = new ResizeObserver(keepInside)
    observer.observe(element)
    window.addEventListener('resize', keepInside)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', keepInside)
    }
  }, [open])

  // Optional close on outside click (the trigger toggles by itself).
  useEffect(() => {
    if (!open || !closeOnOutsideClick) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (windowRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, closeOnOutsideClick, setOpen])

  const close = () => {
    setOpen(false)
    triggerRef.current?.querySelector<HTMLElement>('button, [tabindex]')?.focus()
  }

  const onTitlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggable || !position || event.button !== 0) return
    if ((event.target as HTMLElement).closest(NO_DRAG)) return
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: position,
    }
    setDragging(true)
  }
  const onTitlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current
    const element = windowRef.current
    if (!current || current.pointerId !== event.pointerId || !element) return
    setPosition(
      clampToViewport(
        {
          x: current.origin.x + event.clientX - current.start.x,
          y: current.origin.y + event.clientY - current.start.y,
        },
        element.getBoundingClientRect(),
        viewportSize(),
      ),
    )
  }
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    setDragging(false)
  }

  return (
    <>
      {trigger && (
        <span ref={triggerRef} className="inline-flex" onClick={() => setOpen(!open)}>
          {trigger}
        </span>
      )}
      {open &&
        createPortal(
          <div
            ref={windowRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            tabIndex={-1}
            data-slot="floating-window"
            style={{
              zIndex,
              width,
              left: position?.x ?? 0,
              top: position?.y ?? 0,
              visibility: position ? 'visible' : 'hidden',
            }}
            className={cn(
              'fixed flex max-h-[calc(100vh-1rem)] max-w-[calc(100vw-1rem)] flex-col rounded-lg border bg-popover text-popover-foreground shadow-xl outline-none',
              'animate-in fade-in-0 zoom-in-95',
              dragging && 'shadow-2xl select-none',
              className,
            )}
            onPointerDownCapture={() => bringToFront(id)}
            onKeyDown={(event) => {
              if (closeOnEscape && event.key === 'Escape') {
                event.stopPropagation()
                close()
              }
            }}
          >
            <div
              className={cn(
                'flex items-center gap-2 border-b px-3 py-2',
                draggable && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
              )}
              onPointerDown={onTitlePointerDown}
              onPointerMove={onTitlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <div id={titleId} className="min-w-0 flex-1 truncate text-sm font-medium">
                {title}
              </div>
              {headerActions}
              <button
                type="button"
                aria-label="Đóng"
                className="rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                onClick={close}
              >
                <X className="size-4" />
              </button>
            </div>
            <div className={cn('min-h-0 flex-1 overflow-y-auto p-3', bodyClassName)}>
              {children}
            </div>
            {footer && <div className="border-t px-3 py-2">{footer}</div>}
          </div>,
          document.body,
        )}
    </>
  )
}

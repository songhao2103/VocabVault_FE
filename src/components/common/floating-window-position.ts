/** Placement of a floating window relative to its anchor when it opens. */
export type FloatingWindowPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'

export interface Point {
  x: number
  y: number
}
export interface Size {
  width: number
  height: number
}
export interface Rect extends Point, Size {}

/** Gap kept between the window and the viewport edges. */
export const VIEWPORT_MARGIN = 8

/** Keeps the window inside the viewport (as much as its size allows). */
export function clampToViewport(position: Point, size: Size, viewport: Size): Point {
  const maxX = Math.max(VIEWPORT_MARGIN, viewport.width - size.width - VIEWPORT_MARGIN)
  const maxY = Math.max(VIEWPORT_MARGIN, viewport.height - size.height - VIEWPORT_MARGIN)
  return {
    x: Math.min(Math.max(position.x, VIEWPORT_MARGIN), maxX),
    y: Math.min(Math.max(position.y, VIEWPORT_MARGIN), maxY),
  }
}

/**
 * First position of the window: next to the anchor (like a popover), flipped
 * to the other side when it does not fit, then clamped to the viewport.
 * Without anchor: centered.
 */
export function initialPosition(
  anchor: Rect | null,
  size: Size,
  viewport: Size,
  placement: FloatingWindowPlacement = 'bottom-start',
  offset = 4,
): Point {
  if (!anchor) {
    return clampToViewport(
      { x: (viewport.width - size.width) / 2, y: (viewport.height - size.height) / 2 },
      size,
      viewport,
    )
  }
  const [side, align] = placement.split('-') as ['bottom' | 'top', 'start' | 'end']
  const x = align === 'start' ? anchor.x : anchor.x + anchor.width - size.width
  const below = anchor.y + anchor.height + offset
  const above = anchor.y - offset - size.height
  const fitsBelow = below + size.height <= viewport.height - VIEWPORT_MARGIN
  const fitsAbove = above >= VIEWPORT_MARGIN
  const y =
    side === 'bottom'
      ? fitsBelow || !fitsAbove
        ? below
        : above
      : fitsAbove || !fitsBelow
        ? above
        : below
  return clampToViewport({ x, y }, size, viewport)
}

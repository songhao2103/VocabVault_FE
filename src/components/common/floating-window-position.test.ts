import { describe, expect, it } from 'vitest'
import { clampToViewport, initialPosition } from './floating-window-position'

const viewport = { width: 1000, height: 800 }
const size = { width: 300, height: 200 }
const anchor = { x: 600, y: 100, width: 24, height: 24 }

describe('initialPosition', () => {
  it('opens under the anchor, aligned to its start or end', () => {
    expect(initialPosition(anchor, size, viewport, 'bottom-start')).toEqual({ x: 600, y: 128 })
    expect(initialPosition(anchor, size, viewport, 'bottom-end')).toEqual({ x: 324, y: 128 })
  })

  it('flips above when there is no room below', () => {
    const low = { ...anchor, y: 700 }
    expect(initialPosition(low, size, viewport, 'bottom-start')).toEqual({ x: 600, y: 496 })
  })

  it('stays inside the viewport and centers without anchor', () => {
    expect(initialPosition({ ...anchor, x: 950 }, size, viewport).x).toBe(692)
    expect(initialPosition(null, size, viewport)).toEqual({ x: 350, y: 300 })
  })
})

describe('clampToViewport', () => {
  it('keeps a margin to every edge', () => {
    expect(clampToViewport({ x: -50, y: 9999 }, size, viewport)).toEqual({ x: 8, y: 592 })
  })
})

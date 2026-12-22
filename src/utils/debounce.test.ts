import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounce } from './debounce'

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('calls once with the last args, supports flush and cancel', () => {
    const fn = vi.fn()
    const d = debounce(fn, 100)
    d(1)
    d(2)
    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledExactlyOnceWith(2)

    d(3)
    d.flush()
    expect(fn).toHaveBeenLastCalledWith(3)

    d(4)
    expect(d.isPending()).toBe(true)
    d.cancel()
    vi.runAllTimers()
    expect(fn).toHaveBeenCalledTimes(2)
  })
})

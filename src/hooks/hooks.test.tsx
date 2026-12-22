import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce, useDebouncedCallback } from './use-debounce'
import { useDisclosure, useDisclosureWithData } from './use-disclosure'
import { useLocalStorage } from './use-local-storage'
import { getPageItems, usePagination } from './use-pagination'

describe('getPageItems', () => {
  it('returns all pages when few', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })
  it('adds ellipses around the current page', () => {
    expect(getPageItems(1, 20)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 20])
    expect(getPageItems(10, 20)).toEqual([1, 'ellipsis', 9, 10, 11, 'ellipsis', 20])
    expect(getPageItems(20, 20)).toEqual([1, 'ellipsis', 16, 17, 18, 19, 20])
  })
})

describe('usePagination', () => {
  it('navigates and clamps', () => {
    const { result } = renderHook(() => usePagination({ totalCount: 45, initialPageSize: 10 }))
    expect(result.current.totalPages).toBe(5)
    act(() => result.current.nextPage())
    expect(result.current.page).toBe(2)
    expect(result.current.offset).toBe(10)
    act(() => result.current.setPageSize(20))
    expect(result.current.page).toBe(1)
    expect(result.current.totalPages).toBe(3)
    act(() => result.current.previousPage())
    expect(result.current.page).toBe(1)
  })
})

describe('useDisclosure', () => {
  it('opens, closes and carries data', () => {
    const { result } = renderHook(() => useDisclosure())
    act(() => result.current.open())
    expect(result.current.isOpen).toBe(true)
    act(() => result.current.toggle())
    expect(result.current.isOpen).toBe(false)

    const withData = renderHook(() => useDisclosureWithData<{ id: number }>())
    act(() => withData.result.current.open({ id: 7 }))
    expect(withData.result.current).toMatchObject({ isOpen: true, data: { id: 7 } })
  })
})

describe('debounce hooks', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('useDebounce delays value updates', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'a' },
    })
    rerender({ value: 'ab' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('ab')
  })

  it('useDebouncedCallback calls the latest callback and cancels on unmount', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender, unmount } = renderHook(({ cb }) => useDebouncedCallback(cb, 200), {
      initialProps: { cb: first },
    })
    const stable = result.current
    act(() => result.current.run('x'))
    rerender({ cb: second })
    expect(result.current).toBe(stable)
    act(() => vi.advanceTimersByTime(200))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith('x')

    act(() => result.current.run('y'))
    unmount()
    vi.runAllTimers()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe('useLocalStorage', () => {
  it('persists JSON values', () => {
    const { result } = renderHook(() => useLocalStorage('k', { n: 1 }))
    act(() => result.current[1]((prev) => ({ n: prev.n + 1 })))
    expect(result.current[0]).toEqual({ n: 2 })
    expect(JSON.parse(localStorage.getItem('k') ?? 'null')).toEqual({ n: 2 })
  })
})

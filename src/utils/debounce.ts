export interface Debounced<TArgs extends unknown[]> {
  (...args: TArgs): void
  /** Drops the pending call. */
  cancel: () => void
  /** Runs the pending call immediately. */
  flush: () => void
  isPending: () => boolean
}

/** Framework-agnostic trailing debounce. */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait: number,
): Debounced<TArgs> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastArgs: TArgs | undefined

  const cancel = () => {
    clearTimeout(timer)
    timer = undefined
    lastArgs = undefined
  }
  const flush = () => {
    if (timer === undefined || !lastArgs) return
    const args = lastArgs
    cancel()
    fn(...args)
  }
  const debounced = (...args: TArgs) => {
    lastArgs = args
    clearTimeout(timer)
    timer = setTimeout(flush, wait)
  }
  return Object.assign(debounced, { cancel, flush, isPending: () => timer !== undefined })
}

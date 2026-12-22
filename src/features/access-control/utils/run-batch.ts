import { appToast } from '@/components/common'

export interface BatchResult {
  succeeded: string[]
  failed: { id: string; error: unknown }[]
}

/**
 * The API assigns one item per request: run them in parallel and report
 * partial failures instead of aborting on the first one.
 */
export async function runBatch(
  ids: readonly string[],
  action: (id: string) => Promise<unknown>,
): Promise<BatchResult> {
  const results = await Promise.allSettled(ids.map((id) => action(id)))
  const result: BatchResult = { succeeded: [], failed: [] }
  results.forEach((outcome, index) => {
    const id = ids[index] as string
    if (outcome.status === 'fulfilled') result.succeeded.push(id)
    else result.failed.push({ id, error: outcome.reason })
  })
  return result
}

/** Standard toasts for a batch; throws when nothing succeeded so callers keep dialogs open. */
export function reportBatch(result: BatchResult, successLabel: (count: number) => string) {
  if (result.succeeded.length > 0) appToast.success(successLabel(result.succeeded.length))
  const firstError = result.failed[0]
  if (firstError) {
    appToast.error(firstError.error, {
      description:
        result.failed.length > 1 ? `${result.failed.length} mục không thực hiện được.` : undefined,
    })
  }
  if (result.succeeded.length === 0 && firstError) throw firstError.error
}

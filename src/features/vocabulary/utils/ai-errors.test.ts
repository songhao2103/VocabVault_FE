import { describe, expect, it } from 'vitest'
import { AppError } from '@/services'
import { describeAiError } from './ai-errors'

const error = (code: string, extra: Partial<ConstructorParameters<typeof AppError>[0]> = {}) =>
  new AppError({ kind: 'business', message: 'Thông báo từ server.', code, ...extra })

describe('describeAiError', () => {
  it('lets the user retry transient AI errors only', () => {
    expect(describeAiError(error('Ai.RateLimited')).retryable).toBe(true)
    expect(describeAiError(error('Ai.Unavailable', { kind: 'server' })).retryable).toBe(true)
    expect(describeAiError(error('Ai.InvalidResponse', { kind: 'server' })).retryable).toBe(true)
    expect(describeAiError(error('Ai.ContentBlocked')).retryable).toBe(false)
    expect(describeAiError(error('Ai.NotConfigured', { kind: 'server' })).retryable).toBe(false)
  })

  it('shows validation messages from error.details', () => {
    const view = describeAiError(
      error('Validation.Failed', {
        kind: 'validation',
        fieldErrors: { text: ['Từ cần dịch không được để trống.'] },
      }),
    )
    expect(view.message).toBe('Từ cần dịch không được để trống.')
    expect(view.retryable).toBe(false)
  })

  it('explains a missing AiAssistant.Use permission', () => {
    const view = describeAiError(error('Auth.Forbidden', { kind: 'forbidden' }))
    expect(view.title).toBe('Không có quyền dùng AI')
    expect(view.retryable).toBe(false)
  })
})

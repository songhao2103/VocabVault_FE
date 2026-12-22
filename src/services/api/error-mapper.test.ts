import { AxiosError, AxiosHeaders, CanceledError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { AppError } from '../types/app-error'
import { toAppError } from './error-mapper'
import { DEFAULT_ERROR_MESSAGES } from './error-messages'

function axiosError(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() }
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, {}, response)
}

describe('toAppError', () => {
  it('classifies by status', () => {
    expect(toAppError(axiosError(401, {})).kind).toBe('unauthorized')
    expect(toAppError(axiosError(403, {})).kind).toBe('forbidden')
    expect(toAppError(axiosError(404, {})).kind).toBe('not_found')
    expect(toAppError(axiosError(409, {})).kind).toBe('conflict')
  })

  it('400 with field errors → validation, without → business', () => {
    const validation = toAppError(
      axiosError(400, { title: 'Invalid', errors: { Email: ['Trùng'] } }),
    )
    expect(validation.kind).toBe('validation')
    expect(validation.fieldErrors).toEqual({ email: ['Trùng'] })

    const business = toAppError(axiosError(400, { detail: 'Không đủ tồn kho' }))
    expect(business.kind).toBe('business')
    expect(business.message).toBe('Không đủ tồn kho')
  })

  it('never exposes server error details to users', () => {
    const error = toAppError(
      axiosError(500, { detail: 'NullReferenceException at Foo.Bar()', traceId: 't-1' }),
    )
    expect(error.kind).toBe('server')
    expect(error.message).toBe(DEFAULT_ERROR_MESSAGES.server)
    expect(error.traceId).toBe('t-1')
    expect(error.isRetryable).toBe(true)
  })

  it('handles network, timeout, cancel and unknown errors', () => {
    const network = new AxiosError('Network Error', 'ERR_NETWORK', { headers: new AxiosHeaders() })
    expect(toAppError(network).kind).toBe('network')
    const timeout = new AxiosError('timeout', 'ECONNABORTED', { headers: new AxiosHeaders() })
    expect(toAppError(timeout).kind).toBe('timeout')
    expect(toAppError(new CanceledError()).kind).toBe('cancelled')
    expect(toAppError(new Error('boom'))).toMatchObject({
      kind: 'unknown',
      message: DEFAULT_ERROR_MESSAGES.unknown,
    })
  })

  it('passes AppError through', () => {
    const original = new AppError({ kind: 'business', message: 'x' })
    expect(toAppError(original)).toBe(original)
  })
})

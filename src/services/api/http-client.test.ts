import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { server } from '@/mocks/node'
import { apiClient } from './api-client'
import { registerAuthHandlers } from './auth-bridge'
import { createResourceService } from './resource-service'

describe('http client + interceptors', () => {
  let unregister: (() => void) | undefined
  afterEach(() => unregister?.())

  it('refreshes once on concurrent 401s and replays the requests', async () => {
    let token = 'expired'
    const refreshAccessToken = vi.fn(async () => {
      token = 'fresh'
      return token
    })
    const onSessionExpired = vi.fn()
    unregister = registerAuthHandlers({
      getAccessToken: () => token,
      refreshAccessToken,
      onSessionExpired,
    })

    server.use(
      http.get('*/api/secure', ({ request }) =>
        request.headers.get('Authorization') === 'Bearer fresh'
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({ title: 'Unauthorized' }, { status: 401 }),
      ),
    )

    const results = await Promise.all([
      apiClient.get('/secure'),
      apiClient.get('/secure'),
      apiClient.get('/secure'),
    ])
    expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }])
    expect(refreshAccessToken).toHaveBeenCalledTimes(1)
    expect(onSessionExpired).not.toHaveBeenCalled()
  })

  it('ends the session when refresh fails', async () => {
    const onSessionExpired = vi.fn()
    unregister = registerAuthHandlers({
      getAccessToken: () => 'expired',
      refreshAccessToken: async () => null,
      onSessionExpired,
    })
    server.use(http.get('*/api/secure', () => HttpResponse.json({}, { status: 401 })))
    await expect(apiClient.get('/secure')).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(onSessionExpired).toHaveBeenCalledTimes(1)
  })

  it('turns { success: false } envelopes into business errors', async () => {
    server.use(
      http.get('*/api/envelope', () =>
        HttpResponse.json({ success: false, message: 'Hết hạn mức' }),
      ),
    )
    await expect(apiClient.get('/envelope')).rejects.toMatchObject({
      kind: 'business',
      message: 'Hết hạn mức',
    })
  })

  it('maps ApiResponse failures by HTTP status, keeping error.code and details', async () => {
    const envelope = (status: number, code: string, message: string, details = null as unknown) =>
      HttpResponse.json(
        { success: false, data: null, error: { code, message, details }, statusCode: status },
        { status },
      )
    server.use(
      http.get('*/api/r400', () =>
        envelope(400, 'Validation.Failed', 'Dữ liệu không hợp lệ', { Email: ['Sai'] }),
      ),
      http.get('*/api/r404', () => envelope(404, 'Word.NotFound', 'Không tìm thấy từ')),
      http.get('*/api/r409', () => envelope(409, 'Word.Duplicate', 'Từ đã tồn tại')),
      http.get('*/api/r422', () => envelope(422, 'Deck.Failure', 'Không thể xử lý')),
      http.get('*/api/r500', () => envelope(500, 'Server.Error', 'NullReferenceException')),
    )
    await expect(apiClient.get('/r400')).rejects.toMatchObject({
      kind: 'validation',
      code: 'Validation.Failed',
      fieldErrors: { email: ['Sai'] },
    })
    await expect(apiClient.get('/r404')).rejects.toMatchObject({
      kind: 'not_found',
      code: 'Word.NotFound',
      message: 'Không tìm thấy từ',
    })
    await expect(apiClient.get('/r409')).rejects.toMatchObject({ kind: 'conflict' })
    await expect(apiClient.get('/r422')).rejects.toMatchObject({
      kind: 'business',
      message: 'Không thể xử lý',
    })
    const serverError = apiClient.get('/r500')
    await expect(serverError).rejects.toMatchObject({ kind: 'server', status: 500 })
    await expect(serverError).rejects.not.toMatchObject({ message: 'NullReferenceException' })
  })

  it('uses the envelope statusCode for { success: false } with HTTP 200', async () => {
    server.use(
      http.get('*/api/soft404', () =>
        HttpResponse.json({
          success: false,
          data: null,
          error: { code: 'Word.NotFound', message: 'Không tìm thấy', details: null },
          statusCode: 404,
        }),
      ),
    )
    await expect(apiClient.get('/soft404')).rejects.toMatchObject({
      kind: 'not_found',
      status: 404,
      code: 'Word.NotFound',
    })
  })

  it('validates payloads with an optional zod schema', async () => {
    const { z } = await import('zod')
    server.use(http.get('*/api/typed', () => HttpResponse.json({ id: 'not-a-number' })))
    await expect(
      apiClient.get('/typed', { schema: z.object({ id: z.number() }) }),
    ).rejects.toMatchObject({ kind: 'unknown' })
  })

  it('resource service serializes list params and normalizes paging', async () => {
    let receivedUrl = ''
    server.use(
      http.get('*/api/products', ({ request }) => {
        receivedUrl = request.url
        return HttpResponse.json({ items: [{ id: 1 }], totalCount: 31, page: 2, pageSize: 10 })
      }),
    )
    const service = createResourceService<{ id: number }>('/products')
    const result = await service.list({
      page: 2,
      pageSize: 10,
      sort: [{ field: 'name', direction: 'desc' }],
      filters: { status: ['a', 'b'] },
    })
    expect(result).toEqual({
      items: [{ id: 1 }],
      totalCount: 31,
      page: 2,
      pageSize: 10,
      totalPages: 4,
    })
    const url = new URL(receivedUrl)
    expect(url.searchParams.get('orderBy')).toBe('name desc')
    expect(url.searchParams.getAll('status')).toEqual(['a', 'b'])
  })
})

import { http } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { server } from '@/mocks/node'
import { apiUrl, fail, ok } from '@/mocks/utils'
import { mockSession, renderWithProviders, resetSession, screen, waitFor } from '@/test/test-utils'
import { WordTable } from './components/word-table'
import type { WordSummary } from './types'

let word: WordSummary
let queries: URLSearchParams[]

beforeEach(() => {
  mockSession()
  queries = []
  word = {
    id: 'w1',
    text: 'read',
    slug: 'read',
    note: null,
    popularity: 5,
    isLearned: false,
    partsOfSpeech: ['Verb'],
    vietnameseMeanings: ['Đọc'],
    createdAt: '2026-12-17T00:00:00Z',
    updatedAt: null,
  }
  server.use(
    http.get(apiUrl('/topics'), () => ok([])),
    http.get(apiUrl('/words'), ({ request }) => {
      queries.push(new URL(request.url).searchParams)
      return ok({ items: [word], pageIndex: 1, pageSize: 20, totalCount: 1, totalPages: 1 })
    }),
  )
})
afterEach(resetSession)

describe('WordTable', () => {
  it('filters by popularity and learned state, then clears both', async () => {
    const { user } = renderWithProviders(<WordTable />)
    expect(await screen.findByText('Rất phổ biến')).toBeInTheDocument()
    expect(queries[0]?.has('popularity')).toBe(false)
    expect(queries[0]?.has('isLearned')).toBe(false)

    await user.click(screen.getByRole('combobox', { name: 'Lọc theo độ phổ biến' }))
    await user.click(await screen.findByRole('option', { name: 'Ít gặp' }))
    await waitFor(() => expect(queries.at(-1)?.get('popularity')).toBe('2'))

    await user.click(screen.getByRole('combobox', { name: 'Lọc theo trạng thái thuộc' }))
    await user.click(await screen.findByRole('option', { name: 'Chưa thuộc' }))
    await waitFor(() => expect(queries.at(-1)?.get('isLearned')).toBe('false'))
    expect(queries.at(-1)?.get('popularity')).toBe('2')

    await user.click(screen.getByRole('button', { name: 'Bỏ lọc' }))
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Lọc theo độ phổ biến' })).toHaveTextContent(
        'Mọi độ phổ biến',
      ),
    )
    expect(screen.queryByRole('button', { name: 'Bỏ lọc' })).not.toBeInTheDocument()
  })

  it('marks a word as learned and reverts when the server refuses', async () => {
    const bodies: unknown[] = []
    server.use(
      http.put(apiUrl('/words/w1/learned'), async ({ request }) => {
        bodies.push(await request.json())
        if (bodies.length > 1) return fail(404, 'Word.NotFound', 'Không tìm thấy từ vựng.')
        word = { ...word, isLearned: true }
        return ok(true)
      }),
    )
    const { user } = renderWithProviders(<WordTable />)
    const toggle = () => screen.getByRole('switch', { name: 'Đã thuộc "read"' })
    await screen.findByText('Rất phổ biến')

    await user.click(toggle())
    await waitFor(() => expect(toggle()).toBeEnabled())
    expect(toggle()).toBeChecked()

    await user.click(toggle())
    await waitFor(() => expect(bodies).toEqual([{ isLearned: true }, { isLearned: false }]))
    await waitFor(() => expect(toggle()).toBeEnabled())
    expect(toggle()).toBeChecked()
  })
})

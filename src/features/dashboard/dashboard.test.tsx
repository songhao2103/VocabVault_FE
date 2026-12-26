import { http } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { server } from '@/mocks/node'
import { apiUrl, ok } from '@/mocks/utils'
import { mockSession, renderWithProviders, resetSession, screen, waitFor } from '@/test/test-utils'
import { DashboardPage } from './pages/dashboard-page'

const word = {
  id: 'w1',
  text: 'read',
  slug: 'read',
  note: null,
  popularity: 5,
  isLearned: false,
  partsOfSpeech: ['Verb'],
  vietnameseMeanings: ['Đọc', 'Sự đọc'],
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: null,
}

function mockApi(words: unknown[] = [word]) {
  const limits: (string | null)[] = []
  server.use(
    http.get(apiUrl('/dashboard/stats'), () =>
      ok({ totalWords: 120, unlearnedWords: 45, newWords: 8 }),
    ),
    http.get(apiUrl('/dashboard/unlearned-words'), ({ request }) => {
      limits.push(new URL(request.url).searchParams.get('limit'))
      return ok(words)
    }),
  )
  return limits
}

afterEach(() => {
  vi.unstubAllGlobals()
  resetSession()
})

describe('DashboardPage', () => {
  it('shows the stats and the unlearned words, which open their page', async () => {
    mockSession(['Vocabulary.View'])
    const limits = mockApi()
    const { user, router } = renderWithProviders(<DashboardPage />)

    expect(await screen.findByText('120')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Chưa thuộc\s*45/ })).toHaveAttribute(
      'href',
      '/words?learned=false',
    )
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(await screen.findByText('Đọc; Sự đọc')).toBeInTheDocument()
    expect(limits).toEqual(['10'])
    expect(screen.queryByText('Người dùng')).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'read' }))
    expect(router.state.location.pathname).toBe('/words/w1')
  })

  it('plays the audio file of a word without leaving the page', async () => {
    mockSession(['Vocabulary.View'])
    mockApi()
    server.use(
      http.get(apiUrl('/words/w1'), () =>
        ok({
          ...word,
          senses: [],
          topics: [],
          relations: [],
          forms: [
            {
              id: 'f1',
              wordId: 'w1',
              formType: 'Base',
              formText: 'read',
              note: null,
              pronunciations: [
                {
                  id: 'p1',
                  wordFormId: 'f1',
                  accent: 'US',
                  ipa: '',
                  audioUrl: 'https://a/read.mp3',
                },
              ],
            },
          ],
        }),
      ),
    )
    const played: string[] = []
    vi.stubGlobal(
      'Audio',
      class {
        url: string
        pause = vi.fn()
        constructor(url: string) {
          this.url = url
        }
        play() {
          played.push(this.url)
          return Promise.resolve()
        }
      },
    )
    const { user, router } = renderWithProviders(<DashboardPage />)

    await user.click(await screen.findByRole('button', { name: 'Nghe phát âm "read"' }))
    await waitFor(() => expect(played).toEqual(['https://a/read.mp3']))
    expect(router.state.location.pathname).toBe('/')
  })

  it('has an empty state', async () => {
    mockSession(['Vocabulary.View'])
    mockApi([])
    renderWithProviders(<DashboardPage />)
    expect(await screen.findByText('Không có từ nào chưa thuộc')).toBeInTheDocument()
  })

  it('requests nothing without permission', () => {
    mockSession([])
    const limits = mockApi()
    renderWithProviders(<DashboardPage />)
    expect(screen.queryByText('Từ chưa thuộc')).not.toBeInTheDocument()
    expect(limits).toEqual([])
  })
})

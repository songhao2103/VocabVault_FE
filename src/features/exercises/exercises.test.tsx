import { http } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { server } from '@/mocks/node'
import { apiUrl, fail, ok } from '@/mocks/utils'
import {
  mockSession,
  renderWithProviders,
  resetSession,
  screen,
  waitFor,
  within,
} from '@/test/test-utils'
import { ExerciseSessionPage } from './pages/exercise-session-page'
import { ExerciseSetupPage } from './pages/exercise-setup-page'
import type { ExerciseSession, Question, QuestionResult, SessionDetail } from './types'

const EMPTY_KEY = {
  acceptedAnswers: null,
  correctOptionId: null,
  pairs: null,
  sampleAnswer: null,
  translation: null,
  audioAttribution: null,
}

const makeSession = (overrides: Partial<ExerciseSession> = {}): ExerciseSession => ({
  id: 's1',
  mode: 'Mixed',
  type: null,
  topicId: null,
  status: 'InProgress',
  requestedCount: 2,
  totalQuestions: 2,
  answeredCount: 0,
  correctCount: 0,
  reportedCount: 0,
  createdAt: '2026-12-25T02:00:00Z',
  completedAt: null,
  ...overrides,
})

const choice: Question = {
  id: 'q1',
  order: 1,
  type: 'MeaningChoice',
  source: 'Vault',
  content: {
    word: 'run',
    partOfSpeech: 'Verb',
    options: [
      { id: 'x', text: 'ngủ' },
      { id: 'y', text: 'chạy' },
    ],
  },
  result: null,
}

const sentence: Question = {
  id: 'q2',
  order: 2,
  type: 'MakeSentence',
  source: 'Vault',
  content: { word: 'eat', partOfSpeech: 'Verb', meaning: 'ăn' },
  result: null,
}

const makeResult = (overrides: Partial<QuestionResult>): QuestionResult => ({
  isCorrect: true,
  score: 1,
  isReported: false,
  submitted: null,
  answerKey: EMPTY_KEY,
  feedback: null,
  wordIds: [],
  answeredAt: '2026-12-25T02:01:00Z',
  ...overrides,
})

const pagedEmpty = { items: [], pageIndex: 1, pageSize: 3, totalCount: 0, totalPages: 0 }

beforeEach(() => {
  mockSession(['Exercise.Use', 'AiAssistant.Use'])
  server.use(
    http.get(apiUrl('/topics'), () => ok([])),
    http.get(apiUrl('/exercises/sessions'), () => ok(pagedEmpty)),
  )
})
afterEach(resetSession)

const renderSession = (detail: SessionDetail) => {
  server.use(http.get(apiUrl('/exercises/sessions/s1'), () => ok(detail)))
  return renderWithProviders(<div />, {
    route: '/exercises/sessions/s1',
    routes: [{ path: '/exercises/sessions/:id', element: <ExerciseSessionPage /> }],
  })
}

describe('exercise session', () => {
  it('answers with the keyboard, keeps the text when the AI fails, then shows the result', async () => {
    const answers: unknown[] = []
    let aiCalls = 0
    server.use(
      http.post(apiUrl('/exercises/questions/q1/answer'), async ({ request }) => {
        answers.push(await request.json())
        return ok({
          question: {
            ...choice,
            result: makeResult({
              submitted: { answer: 'y', pairs: null, skipped: false },
              answerKey: { ...EMPTY_KEY, correctOptionId: 'y' },
            }),
          },
          session: makeSession({ answeredCount: 1, correctCount: 1 }),
        })
      }),
      http.post(apiUrl('/exercises/questions/q2/answer'), async ({ request }) => {
        answers.push(await request.json())
        if (++aiCalls === 1) return fail(503, 'Ai.Unavailable', 'AI down')
        return ok({
          question: {
            ...sentence,
            result: makeResult({
              isCorrect: false,
              score: 0.67,
              submitted: { answer: 'I eats.', pairs: null, skipped: false },
              feedback: {
                grammarCorrect: false,
                meaningCorrect: true,
                wordUsedCorrectly: true,
                correctedAnswer: 'I eat.',
                issues: [],
                comment: 'Chia sai động từ',
              },
            }),
          },
          session: makeSession({ status: 'Completed', answeredCount: 2, correctCount: 1 }),
        })
      }),
    )
    const { user } = renderSession({ session: makeSession(), questions: [choice, sentence] })

    await screen.findByText('run')
    await user.keyboard('2')
    expect(screen.getByRole('radio', { name: /chạy/ })).toBeChecked()
    await user.keyboard('{Enter}')
    expect(await screen.findByText('Chính xác!')).toBeInTheDocument()

    const next = screen.getByRole('button', { name: 'Câu tiếp' })
    await waitFor(() => expect(next).toHaveFocus())
    await user.keyboard('{Enter}')

    const input = await screen.findByRole('textbox', { name: 'Câu trả lời' })
    await user.type(input, 'I eats.')
    await user.keyboard('{Enter}')
    const retry = await screen.findByRole('button', { name: 'Thử lại' })
    expect(screen.getByRole('textbox', { name: 'Câu trả lời' })).toHaveValue('I eats.')

    await user.click(retry)
    expect(await screen.findByText('I eat.')).toBeInTheDocument()
    expect(answers).toEqual([{ answer: 'y' }, { answer: 'I eats.' }, { answer: 'I eats.' }])

    const card = screen.getByRole('status')
    expect(within(card).getByText('Chưa đúng')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Xem kết quả' })[0] as HTMLElement)
    expect(await screen.findByText('50%')).toBeInTheDocument()
  })

  it('reloads the session when the question was already answered elsewhere', async () => {
    let answered = false
    const { user } = renderSession({ session: makeSession(), questions: [choice, sentence] })
    server.use(
      http.get(apiUrl('/exercises/sessions/s1'), () =>
        ok({
          session: makeSession({ answeredCount: answered ? 1 : 0 }),
          questions: [
            answered
              ? {
                  ...choice,
                  result: makeResult({
                    isCorrect: false,
                    submitted: { answer: null, pairs: null, skipped: true },
                    answerKey: { ...EMPTY_KEY, correctOptionId: 'y' },
                  }),
                }
              : choice,
            sentence,
          ],
        }),
      ),
      http.post(apiUrl('/exercises/questions/q1/answer'), () => {
        answered = true
        return fail(409, 'Exercise.QuestionClosed', 'Closed')
      }),
    )
    await user.click(await screen.findByRole('radio', { name: /ngủ/ }))
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
    expect(await screen.findByText('Bạn đã bỏ qua câu này')).toBeInTheDocument()
    expect(screen.queryByText('Chưa nộp được câu trả lời')).not.toBeInTheDocument()
  })

  it('opens a finished session on its result', async () => {
    renderSession({
      session: makeSession({ status: 'Completed', reportedCount: 2 }),
      questions: [choice, sentence].map((question) => ({
        ...question,
        result: makeResult({ isReported: true, isCorrect: null }),
      })) as Question[],
    })
    expect(await screen.findByText('Không có câu nào được tính điểm.')).toBeInTheDocument()
  })
})

describe('exercise setup', () => {
  it('locks unavailable types and opens the generated session', async () => {
    let body: unknown
    server.use(
      http.get(apiUrl('/exercises/types'), () =>
        ok([
          {
            type: 'TypeWord',
            requiresAi: false,
            isAllowed: true,
            availableWords: 5,
            minWords: 1,
          },
          {
            type: 'MatchPairs',
            requiresAi: false,
            isAllowed: true,
            availableWords: 2,
            minWords: 4,
          },
        ]),
      ),
      http.post(apiUrl('/exercises/sessions'), async ({ request }) => {
        body = await request.json()
        return ok({ session: makeSession(), questions: [choice, sentence] })
      }),
    )
    const { user, router } = renderWithProviders(<ExerciseSetupPage />, {
      routes: [{ path: '/exercises/sessions/:id', element: <p>opened</p> }],
    })

    expect(await screen.findByRole('checkbox', { name: 'Nối cặp' })).toBeDisabled()
    expect(screen.getByText('Cần ít nhất 4 từ, hiện có 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bắt đầu' })).toBeDisabled()

    await user.click(screen.getByRole('checkbox', { name: 'Gõ từ' }))
    await user.click(screen.getByRole('button', { name: 'Bắt đầu (1 dạng)' }))
    expect(await screen.findByText('opened')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/exercises/sessions/s1')
    expect(body).toEqual({ types: ['TypeWord'], topicId: null, count: 10 })
  })
})

import { describe, expect, it } from 'vitest'
import type { ExerciseSession, Question, QuestionOf, QuestionResult } from '../types'
import {
  connectPair,
  findNextUnanswered,
  getSessionScore,
  getTypeLock,
  reviewPairs,
  toAnswerRequest,
} from './session'

const session = (overrides: Partial<ExerciseSession>): ExerciseSession => ({
  id: 's',
  mode: 'Mixed',
  type: null,
  topicId: null,
  status: 'Completed',
  requestedCount: 5,
  totalQuestions: 5,
  answeredCount: 4,
  correctCount: 3,
  reportedCount: 1,
  createdAt: '2026-12-25T02:00:00Z',
  completedAt: null,
  ...overrides,
})

const result = (overrides: Partial<QuestionResult> = {}): QuestionResult => ({
  isCorrect: false,
  score: 0,
  isReported: false,
  submitted: null,
  answerKey: {
    acceptedAnswers: null,
    correctOptionId: null,
    pairs: null,
    sampleAnswer: null,
    translation: null,
    audioAttribution: null,
  },
  feedback: null,
  wordIds: [],
  answeredAt: null,
  ...overrides,
})

const question = (id: string, answered: boolean): Question => ({
  id,
  order: 1,
  type: 'TypeWord',
  source: 'Vault',
  content: { meaning: 'chạy', partOfSpeech: 'Verb' },
  result: answered ? result() : null,
})

describe('getSessionScore', () => {
  it('excludes reported questions', () => {
    expect(getSessionScore(session({}))).toEqual({ correct: 3, total: 4, percent: 75 })
  })

  it('has no percentage when everything was reported', () => {
    const all = session({ answeredCount: 0, correctCount: 0, reportedCount: 5 })
    expect(getSessionScore(all).percent).toBeNull()
  })

  it('only counts answered questions of a session ended early', () => {
    const early = session({
      status: 'Abandoned',
      answeredCount: 2,
      correctCount: 1,
      reportedCount: 0,
    })
    expect(getSessionScore(early)).toEqual({ correct: 1, total: 2, percent: 50 })
  })
})

describe('findNextUnanswered', () => {
  it('goes on, wraps around, and ends with -1', () => {
    const questions = [question('a', false), question('b', true), question('c', false)]
    expect(findNextUnanswered(questions, -1)).toBe(0)
    expect(findNextUnanswered(questions, 0)).toBe(2)
    expect(findNextUnanswered(questions, 2)).toBe(0)
    expect(findNextUnanswered([question('a', true)], 0)).toBe(-1)
    expect(findNextUnanswered([], -1)).toBe(-1)
  })
})

describe('pairs', () => {
  it('releases what both ends were connected to', () => {
    const pairs = [
      { leftId: '1', rightId: 'A' },
      { leftId: '2', rightId: 'B' },
    ]
    expect(connectPair(pairs, { leftId: '1', rightId: 'B' })).toEqual([
      { leftId: '1', rightId: 'B' },
    ])
  })

  it('accepts crossed pairs whose meanings have the same text', () => {
    const match: QuestionOf<'MatchPairs'> = {
      id: 'm',
      order: 1,
      type: 'MatchPairs',
      source: 'Vault',
      content: {
        left: [
          { id: '1', text: 'big' },
          { id: '2', text: 'large' },
          { id: '3', text: 'run' },
        ],
        right: [
          { id: 'A', text: 'to' },
          { id: 'B', text: 'to' },
          { id: 'C', text: 'chạy' },
        ],
      },
      result: result({
        submitted: {
          answer: null,
          skipped: false,
          pairs: [
            { leftId: '1', rightId: 'B' },
            { leftId: '2', rightId: 'A' },
          ],
        },
        answerKey: {
          ...result().answerKey,
          pairs: [
            { leftId: '1', rightId: 'A' },
            { leftId: '2', rightId: 'B' },
            { leftId: '3', rightId: 'C' },
          ],
        },
      }),
    }
    expect(reviewPairs(match).map((pair) => pair.isCorrect)).toEqual([true, true, false])
  })
})

it('does not submit blank answers', () => {
  expect(toAnswerRequest(question('a', false), { answer: '  ', pairs: [] })).toBeNull()
})

it('explains why a type is locked', () => {
  const info = { type: 'FillBlank', requiresAi: true, isAllowed: true } as const
  expect(getTypeLock({ ...info, availableWords: 5, minWords: 4 })).toBeNull()
  expect(getTypeLock({ ...info, availableWords: 3, minWords: 4 })).toBe('words')
  expect(getTypeLock({ ...info, isAllowed: false, availableWords: 3, minWords: 4 })).toBe(
    'permission',
  )
})

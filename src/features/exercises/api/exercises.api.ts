import { apiClient, createResourceService, type ListParams } from '@/services'
import { buildUrl } from '@/utils/url'
import { AI_REQUEST_TIMEOUT_MS } from '../constants'
import type {
  AnswerRequest,
  CreateSessionRequest,
  ExerciseSession,
  ExerciseTypeInfo,
  QuestionUpdate,
  SessionDetail,
  SessionFilters,
} from '../types'

export const EXERCISE_ENDPOINTS = {
  types: '/exercises/types',
  sessions: '/exercises/sessions',
  session: '/exercises/sessions/:sessionId',
  abandon: '/exercises/sessions/:sessionId/abandon',
  answer: '/exercises/questions/:questionId/answer',
  report: '/exercises/questions/:questionId/report',
} as const

const E = EXERCISE_ENDPOINTS

const sessionResource = createResourceService<
  ExerciseSession,
  CreateSessionRequest,
  never,
  SessionFilters
>(E.sessions)

export const exercisesApi = {
  types: (topicId: string | null, signal?: AbortSignal) =>
    apiClient.get<ExerciseTypeInfo[]>(E.types, {
      params: { topicId: topicId ?? undefined },
      signal,
    }),

  sessions: (params: ListParams<SessionFilters>, signal?: AbortSignal) =>
    sessionResource.list(params, { signal }),

  session: (sessionId: string, signal?: AbortSignal) =>
    apiClient.get<SessionDetail>(buildUrl(E.session, { sessionId }), { signal }),

  create: (body: CreateSessionRequest) =>
    apiClient.post<SessionDetail, CreateSessionRequest>(E.sessions, body, {
      timeout: AI_REQUEST_TIMEOUT_MS,
    }),

  answer: (questionId: string, body: AnswerRequest) =>
    apiClient.post<QuestionUpdate, AnswerRequest>(buildUrl(E.answer, { questionId }), body, {
      timeout: AI_REQUEST_TIMEOUT_MS,
    }),

  report: (questionId: string) =>
    apiClient.post<QuestionUpdate>(buildUrl(E.report, { questionId })),

  abandon: (sessionId: string) =>
    apiClient.post<ExerciseSession>(buildUrl(E.abandon, { sessionId })),
}

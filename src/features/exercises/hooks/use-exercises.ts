import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { appToast } from '@/components/common'
import { createQueryKeys } from '@/lib/query'
import { toAppError, type ListParams } from '@/services'
import { exercisesApi } from '../api/exercises.api'
import { sessionPath } from '../constants'
import type {
  AnswerRequest,
  CreateSessionRequest,
  QuestionUpdate,
  SessionDetail,
  SessionFilters,
} from '../types'
import { mayBeOutdated } from '../utils/exercise-errors'

export const exerciseKeys = createQueryKeys('exercises')

export const exerciseQueries = {
  types: (topicId: string | null) =>
    queryOptions({
      queryKey: exerciseKeys.custom('types', topicId),
      queryFn: ({ signal }) => exercisesApi.types(topicId, signal),
      // Depends on the word book, edited elsewhere.
      staleTime: 0,
    }),
  sessions: (params: ListParams<SessionFilters>) =>
    queryOptions({
      queryKey: exerciseKeys.list(params),
      queryFn: ({ signal }) => exercisesApi.sessions(params, signal),
      placeholderData: keepPreviousData,
    }),
  session: (sessionId: string) =>
    queryOptions({
      queryKey: exerciseKeys.detail(sessionId),
      queryFn: ({ signal }) => exercisesApi.session(sessionId, signal),
    }),
}

export const useExerciseTypes = (topicId: string | null) => useQuery(exerciseQueries.types(topicId))

export const useSessions = (params: ListParams<SessionFilters>) =>
  useQuery(exerciseQueries.sessions(params))

export const useSession = (sessionId: string) => useQuery(exerciseQueries.session(sessionId))

const refreshLists = (queryClient: QueryClient) =>
  void queryClient.invalidateQueries({ queryKey: exerciseKeys.lists() })

/** Patches the cached session; an older reload in flight must not overwrite it. */
async function updateSession(
  queryClient: QueryClient,
  sessionId: string,
  update: (detail: SessionDetail) => SessionDetail,
) {
  const queryKey = exerciseKeys.detail(sessionId)
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData<SessionDetail>(queryKey, (old) => old && update(old))
  refreshLists(queryClient)
}

const applyUpdate =
  ({ question, session }: QuestionUpdate) =>
  (detail: SessionDetail): SessionDetail => ({
    session,
    questions: detail.questions.map((item) => (item.id === question.id ? question : item)),
  })

/** Generates a session and opens it. Errors are shown inline by the caller. */
export function useStartSession() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { mutate, isPending, error, variables } = useMutation({
    mutationFn: (request: CreateSessionRequest) => exercisesApi.create(request),
    onSuccess: (detail) => queryClient.setQueryData(exerciseKeys.detail(detail.session.id), detail),
    // After a timeout the session may exist anyway: "Đang làm dở" must show it.
    onSettled: () => refreshLists(queryClient),
    meta: { silent: true },
  })

  const start = (request: CreateSessionRequest) =>
    mutate(request, {
      // Not called when the user has left the page meanwhile.
      onSuccess: ({ session }) => {
        if (session.totalQuestions < session.requestedCount) {
          appToast.info(`Chỉ đủ dữ liệu cho ${session.totalQuestions} câu.`)
        }
        void navigate(sessionPath(session.id))
      },
    })

  return { start, isPending, error, request: variables }
}

/** Submits one answer. Errors are shown next to the question. */
export function useAnswerQuestion(sessionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ questionId, body }: { questionId: string; body: AnswerRequest }) =>
      exercisesApi.answer(questionId, body),
    onSuccess: (update) => updateSession(queryClient, sessionId, applyUpdate(update)),
    // Already answered elsewhere, or graded after our timeout: show the real state.
    onError: (error) =>
      mayBeOutdated(toAppError(error))
        ? queryClient.invalidateQueries({ queryKey: exerciseKeys.detail(sessionId) })
        : undefined,
    meta: { silent: true },
  })
}

export function useReportQuestion(sessionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (questionId: string) => exercisesApi.report(questionId),
    onSuccess: (update) => updateSession(queryClient, sessionId, applyUpdate(update)),
    meta: { successMessage: 'Đã báo câu lỗi, câu này không tính điểm' },
  })
}

export function useAbandonSession(sessionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => exercisesApi.abandon(sessionId),
    onSuccess: (session) =>
      updateSession(queryClient, sessionId, (detail) => ({ ...detail, session })),
    onError: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.detail(sessionId) }),
  })
}

import { useCallback } from 'react'
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { patchEntityInLists } from '@/lib/query'
import type { ListParams } from '@/services'
import { topicsApi, wordPartsApi, wordsApi } from '../api/vocabulary.api'
import { topicKeys, wordKeys } from '../api/vocabulary.keys'
import { WORD_ERROR_CODES } from '../constants'
import { toCreateWordRequest, type WordEditorOutput } from '../schemas/word-editor.schema'
import type {
  CreateRelationRequest,
  Topic,
  TopicRequest,
  WordDetail,
  WordListFilters,
  WordSummary,
} from '../types'
import { saveWordChanges, type OnCreated, type WordEditorApi } from '../utils/save-word-changes'
import { hasMissingAudio } from '../utils/word-audio'
import { atPath } from '../utils/word-errors'

// ---------------------------------------------------------------- queries

export const vocabularyQueries = {
  topics: () =>
    queryOptions({
      queryKey: topicKeys.all,
      queryFn: ({ signal }) => topicsApi.list(signal),
      // Only changes through the mutations below, or on another device.
      staleTime: 5 * 60_000,
    }),
  words: (params: ListParams<WordListFilters>) =>
    queryOptions({
      queryKey: wordKeys.list(params),
      queryFn: ({ signal }) => wordsApi.list(params, signal),
      placeholderData: keepPreviousData,
    }),
  word: (wordId: string) =>
    queryOptions({
      queryKey: wordKeys.detail(wordId),
      queryFn: ({ signal }) => wordsApi.getById(wordId, signal),
    }),
}

export const useTopics = () => useQuery(vocabularyQueries.topics())

export const useWords = (params: ListParams<WordListFilters>, enabled = true) =>
  useQuery({ ...vocabularyQueries.words(params), enabled })

export const useWord = (wordId: string) => useQuery(vocabularyQueries.word(wordId))

/** Loads a word on demand (cached like the detail page). */
export function useLoadWord() {
  const queryClient = useQueryClient()
  return useCallback(
    (wordId: string) => queryClient.fetchQuery(vocabularyQueries.word(wordId)),
    [queryClient],
  )
}

// -------------------------------------------------------------- mutations

const AUDIO_REFRESH_DELAYS = [3_000, 6_000, 12_000]

/**
 * After a save the server looks for audio in the background: reloads the word
 * a few times while it is displayed. Bounded, as many words never get any.
 */
async function refreshMissingAudio(queryClient: QueryClient, wordId: string) {
  const queryKey = wordKeys.detail(wordId)
  for (const delay of AUDIO_REFRESH_DELAYS) {
    await new Promise((resolve) => setTimeout(resolve, delay))
    const word = queryClient.getQueryData<WordDetail>(queryKey)
    if (!word || !hasMissingAudio(word)) return
    await queryClient.refetchQueries({ queryKey, type: 'active' })
  }
}

const DUPLICATE_TEXT = { [WORD_ERROR_CODES.wordDuplicate]: 'text' }

/** `POST /api/words` with every child: one transaction on the server. */
export function useCreateWord() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: WordEditorOutput) =>
      atPath('', () => wordsApi.create(toCreateWordRequest(values)), DUPLICATE_TEXT),
    onSuccess: (word) => {
      queryClient.setQueryData(wordKeys.detail(word.id), word)
      void refreshMissingAudio(queryClient, word.id)
    },
    meta: { successMessage: 'Đã thêm từ', invalidates: [wordKeys.lists()] },
  })
}

const editorApi: WordEditorApi = { ...wordPartsApi, updateWord: wordsApi.update }

/**
 * Saves an edited word through the child endpoints (diff against `baseline`),
 * then reloads it. Whatever happens, the detail is refreshed so the next save
 * diffs against the real server state.
 */
export function useSaveWord(wordId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      baseline,
      values,
      onCreated,
    }: {
      baseline: WordDetail
      values: WordEditorOutput
      onCreated: OnCreated
    }) => {
      const requests = await saveWordChanges(editorApi, baseline, values, onCreated)
      if (requests === 0) return { word: baseline, requests }
      void queryClient.invalidateQueries({ queryKey: wordKeys.lists() })
      // An audio refresh started before the last request would return outdated data.
      await queryClient.cancelQueries({ queryKey: wordKeys.detail(wordId) })
      const word = await queryClient.fetchQuery({ ...vocabularyQueries.word(wordId), staleTime: 0 })
      void refreshMissingAudio(queryClient, wordId)
      return { word, requests }
    },
    // A partial success leaves the server ahead of the cache.
    onError: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: wordKeys.detail(wordId) }),
        queryClient.invalidateQueries({ queryKey: wordKeys.lists() }),
      ]),
  })
}

/** Marks a word as learned / not learned (shown immediately, reverted on error). */
export function useSetLearned(wordId: string) {
  const queryClient = useQueryClient()
  const detailKey = wordKeys.detail(wordId)
  const patchDetail = (isLearned: boolean) =>
    queryClient.setQueryData<WordDetail>(detailKey, (word) => word && { ...word, isLearned })
  return useMutation({
    mutationFn: (isLearned: boolean) => wordsApi.setLearned(wordId, isLearned),
    onMutate: async (isLearned) => {
      await queryClient.cancelQueries({ queryKey: detailKey })
      const rollbackLists = await patchEntityInLists<WordSummary>(
        queryClient,
        wordKeys.lists(),
        (word) => word.id === wordId,
        (word) => ({ ...word, isLearned }),
      )
      patchDetail(isLearned)
      return { rollbackLists }
    },
    onSuccess: patchDetail,
    onError: (_error, isLearned, context) => {
      context?.rollbackLists()
      patchDetail(!isLearned)
    },
    // The state drives the order and the filters of the list.
    onSettled: () => void queryClient.invalidateQueries({ queryKey: wordKeys.lists() }),
  })
}

export function useDeleteWord() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (wordId: string) => wordsApi.remove(wordId),
    onSuccess: (_, wordId) => {
      // Still observed when deleted from its own page: that page navigates away first.
      queryClient.removeQueries({ queryKey: wordKeys.detail(wordId), type: 'inactive' })
      // Relations of other words pointing to it disappear too.
      void queryClient.invalidateQueries({
        queryKey: wordKeys.details(),
        predicate: (query) => query.queryKey[2] !== wordId,
      })
    },
    meta: { successMessage: 'Đã xoá từ', invalidates: [wordKeys.lists()] },
  })
}

/** Relations show on both words: every cached detail is refreshed. */
export function useCreateRelation(wordId: string) {
  return useMutation({
    mutationFn: (body: CreateRelationRequest) => wordPartsApi.createRelation(wordId, body),
    meta: { successMessage: 'Đã thêm quan hệ', invalidates: [wordKeys.details()] },
  })
}

export function useDeleteRelation(wordId: string) {
  return useMutation({
    mutationFn: (relationId: string) => wordPartsApi.deleteRelation(wordId, relationId),
    meta: { successMessage: 'Đã xoá quan hệ', invalidates: [wordKeys.details()] },
  })
}

// ---------------------------------------------------------------- topics

const DUPLICATE_TOPIC = { [WORD_ERROR_CODES.topicDuplicate]: 'name' }

/** Applies a change to every cached copy of the topics: the catalogue and the words. */
function patchTopics(queryClient: QueryClient, patch: (topics: Topic[]) => Topic[]) {
  queryClient.setQueryData<Topic[]>(topicKeys.all, (topics) => topics && patch(topics))
  queryClient.setQueriesData<WordDetail>(
    { queryKey: wordKeys.details() },
    (word) => word && { ...word, topics: patch(word.topics) },
  )
}

/** Refreshes the catalogue even after an error: a 404/409 means the cache is outdated. */
const useRefreshTopics = () => {
  const queryClient = useQueryClient()
  return () => void queryClient.invalidateQueries({ queryKey: topicKeys.all })
}

export function useCreateTopic() {
  const queryClient = useQueryClient()
  const refreshTopics = useRefreshTopics()
  return useMutation({
    mutationFn: (body: TopicRequest) => atPath('', () => topicsApi.create(body), DUPLICATE_TOPIC),
    onSuccess: (topic) =>
      queryClient.setQueryData<Topic[]>(topicKeys.all, (topics) => topics && [...topics, topic]),
    onSettled: refreshTopics,
    meta: { successMessage: 'Đã tạo chủ đề' },
  })
}

export function useUpdateTopic() {
  const queryClient = useQueryClient()
  const refreshTopics = useRefreshTopics()
  return useMutation({
    mutationFn: ({ topicId, body }: { topicId: string; body: TopicRequest }) =>
      atPath('', () => topicsApi.update(topicId, body), DUPLICATE_TOPIC),
    onSuccess: (updated) =>
      patchTopics(queryClient, (topics) =>
        topics.map((topic) => (topic.id === updated.id ? updated : topic)),
      ),
    onSettled: refreshTopics,
    meta: { successMessage: 'Đã lưu chủ đề' },
  })
}

/** The words of the topic are kept: they only lose the link. */
export function useDeleteTopic() {
  const queryClient = useQueryClient()
  const refreshTopics = useRefreshTopics()
  return useMutation({
    mutationFn: (topicId: string) => topicsApi.remove(topicId),
    onSuccess: (_, topicId) =>
      patchTopics(queryClient, (topics) => topics.filter((topic) => topic.id !== topicId)),
    onSettled: refreshTopics,
    meta: { successMessage: 'Đã xoá chủ đề' },
  })
}

import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ListParams } from '@/services'
import { topicsApi, wordPartsApi, wordsApi } from '../api/vocabulary.api'
import { topicKeys, wordKeys } from '../api/vocabulary.keys'
import { WORD_ERROR_CODES } from '../constants'
import { toCreateWordRequest, type WordEditorOutput } from '../schemas/word-editor.schema'
import type { CreateRelationRequest, WordDetail, WordListFilters } from '../types'
import { saveWordChanges, type OnCreated, type WordEditorApi } from '../utils/save-word-changes'
import { atPath } from '../utils/word-errors'

// ---------------------------------------------------------------- queries

export const vocabularyQueries = {
  topics: () =>
    queryOptions({
      queryKey: topicKeys.all,
      queryFn: ({ signal }) => topicsApi.list(signal),
      // System catalogue: practically static.
      staleTime: Infinity,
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

// -------------------------------------------------------------- mutations

const DUPLICATE_TEXT = { [WORD_ERROR_CODES.wordDuplicate]: 'text' }

/** `POST /api/words` with every child: one transaction on the server. */
export function useCreateWord() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: WordEditorOutput) =>
      atPath('', () => wordsApi.create(toCreateWordRequest(values)), DUPLICATE_TEXT),
    onSuccess: (word) => queryClient.setQueryData(wordKeys.detail(word.id), word),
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
      const word = await queryClient.fetchQuery({ ...vocabularyQueries.word(wordId), staleTime: 0 })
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

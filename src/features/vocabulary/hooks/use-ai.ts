import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { aiApi } from '../api/ai.api'
import type {
  CheckSenseRequest,
  CheckTranslationRequest,
  CheckWordFormRequest,
  SuggestWordFormsRequest,
  AiLanguage,
  CheckSentenceRequest,
  CheckWordRequest,
  TranslateWordRequest,
} from '../types'

/**
 * AI calls go through the query cache:
 * - same input → same answer for the session (no second call, saves quota);
 * - leaving the screen / changing the input cancels the pending request
 *   (TanStack aborts the signal of an unobserved query);
 * - no automatic retry (the server already retries), the UI offers "Thử lại";
 * - errors are shown inline by the caller, never toasted.
 */
const AI_QUERY_DEFAULTS = {
  staleTime: Infinity,
  gcTime: 60 * 60_000,
  retry: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  meta: { silent: true },
} as const

// ------------------------------------------------------------ normalizers

/** Canonical request (trimmed, defaults filled) = stable cache key. */
export function normalizeTranslateRequest(request: TranslateWordRequest) {
  const sourceLanguage: AiLanguage = request.sourceLanguage ?? 'en'
  const targetLanguage: AiLanguage =
    request.targetLanguage ?? (sourceLanguage === 'en' ? 'vi' : 'en')
  const context = request.context?.trim()
  return {
    text: request.text.trim(),
    sourceLanguage,
    targetLanguage,
    ...(context ? { context } : {}),
  } satisfies TranslateWordRequest
}

export const normalizeCheckWordRequest = (request: CheckWordRequest): CheckWordRequest => ({
  text: request.text.trim(),
})

export function normalizeCheckSentenceRequest(request: CheckSentenceRequest) {
  const targetWord = request.targetWord?.trim()
  return {
    sentence: request.sentence.trim(),
    ...(targetWord ? { targetWord } : {}),
  } satisfies CheckSentenceRequest
}

// ------------------------------------------------------------------ queries

/** Trims strings and drops empty optional ones (stable cache keys, no empty fields sent). */
export function compactRequest<T extends object>(request: T): T {
  const entries = Object.entries(request)
    .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value] as const)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
  return Object.fromEntries(entries) as T
}

export const aiKeys = {
  all: ['ai'] as const,
  translate: (request: TranslateWordRequest) => ['ai', 'translate-word', request] as const,
  checkWord: (request: CheckWordRequest) => ['ai', 'check-word', request] as const,
  checkSentence: (request: CheckSentenceRequest) => ['ai', 'check-sentence', request] as const,
  checkSense: (request: CheckSenseRequest) => ['ai', 'check-sense', request] as const,
  checkTranslation: (request: CheckTranslationRequest) =>
    ['ai', 'check-translation', request] as const,
  checkWordForm: (request: CheckWordFormRequest) => ['ai', 'check-word-form', request] as const,
  suggestWordForms: (request: SuggestWordFormsRequest) =>
    ['ai', 'suggest-word-forms', request] as const,
}

export const aiQueries = {
  translate: (request: TranslateWordRequest) => {
    const body = normalizeTranslateRequest(request)
    return queryOptions({
      queryKey: aiKeys.translate(body),
      queryFn: ({ signal }) => aiApi.translateWord(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
  checkWord: (request: CheckWordRequest) => {
    const body = normalizeCheckWordRequest(request)
    return queryOptions({
      queryKey: aiKeys.checkWord(body),
      queryFn: ({ signal }) => aiApi.checkWord(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
  checkSentence: (request: CheckSentenceRequest) => {
    const body = normalizeCheckSentenceRequest(request)
    return queryOptions({
      queryKey: aiKeys.checkSentence(body),
      queryFn: ({ signal }) => aiApi.checkSentence(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
}

export const aiCheckQueries = {
  checkSense: (request: CheckSenseRequest) => {
    const body = compactRequest(request)
    return queryOptions({
      queryKey: aiKeys.checkSense(body),
      queryFn: ({ signal }) => aiApi.checkSense(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
  checkTranslation: (request: CheckTranslationRequest) => {
    const body = compactRequest(request)
    return queryOptions({
      queryKey: aiKeys.checkTranslation(body),
      queryFn: ({ signal }) => aiApi.checkTranslation(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
  checkWordForm: (request: CheckWordFormRequest) => {
    const body = compactRequest(request)
    return queryOptions({
      queryKey: aiKeys.checkWordForm(body),
      queryFn: ({ signal }) => aiApi.checkWordForm(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
  suggestWordForms: (request: SuggestWordFormsRequest) => {
    const body = compactRequest({
      ...request,
      partsOfSpeech: request.partsOfSpeech?.length ? request.partsOfSpeech : undefined,
    })
    return queryOptions({
      queryKey: aiKeys.suggestWordForms(body),
      queryFn: ({ signal }) => aiApi.suggestWordForms(body, signal),
      ...AI_QUERY_DEFAULTS,
    })
  },
}

// -------------------------------------------------------------------- hooks
// `null` = nothing requested yet (the query stays idle).

export function useTranslateWord(request: TranslateWordRequest | null) {
  return useQuery({ ...aiQueries.translate(request ?? { text: '' }), enabled: request !== null })
}

export function useCheckWord(request: CheckWordRequest | null) {
  return useQuery({ ...aiQueries.checkWord(request ?? { text: '' }), enabled: request !== null })
}

export function useCheckSentence(request: CheckSentenceRequest | null) {
  return useQuery({
    ...aiQueries.checkSentence(request ?? { sentence: '' }),
    enabled: request !== null,
  })
}

/** Imperative translate (e.g. "Điền bằng AI"): reuses the session cache. */
export function useFetchTranslation() {
  const queryClient = useQueryClient()
  return useCallback(
    (request: TranslateWordRequest) => queryClient.fetchQuery(aiQueries.translate(request)),
    [queryClient],
  )
}

export function useCheckSense(request: CheckSenseRequest | null) {
  return useQuery({
    ...aiCheckQueries.checkSense(
      request ?? { word: '', partOfSpeech: 'Noun', vietnameseMeaning: '' },
    ),
    enabled: request !== null,
  })
}

export function useCheckTranslation(request: CheckTranslationRequest | null) {
  return useQuery({
    ...aiCheckQueries.checkTranslation(request ?? { source: '', translation: '' }),
    enabled: request !== null,
  })
}

export function useCheckWordForm(request: CheckWordFormRequest | null) {
  return useQuery({
    ...aiCheckQueries.checkWordForm(request ?? { baseWord: '', formType: 'Base', formText: '' }),
    enabled: request !== null,
  })
}

/** Imperative `suggest-word-forms` ("Điền dạng từ bằng AI"), cached for the session. */
export function useFetchWordFormSuggestions() {
  const queryClient = useQueryClient()
  return useCallback(
    (request: SuggestWordFormsRequest) =>
      queryClient.fetchQuery(aiCheckQueries.suggestWordForms(request)),
    [queryClient],
  )
}

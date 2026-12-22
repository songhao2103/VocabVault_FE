import { apiClient } from '@/services'
import type {
  AiAnswer,
  AskAiRequest,
  CheckSenseRequest,
  CheckTranslationRequest,
  CheckWordFormRequest,
  SenseCheck,
  SuggestWordFormsRequest,
  TranslationCheck,
  WordFormCheck,
  WordFormSuggestions,
  CheckSentenceRequest,
  CheckWordRequest,
  SentenceCheck,
  TranslateWordRequest,
  WordCheck,
  WordTranslation,
} from '../types'

export const AI_ENDPOINTS = {
  translateWord: '/ai/translate-word',
  checkWord: '/ai/check-word',
  checkSentence: '/ai/check-sentence',
  checkSense: '/ai/check-sense',
  checkTranslation: '/ai/check-translation',
  checkWordForm: '/ai/check-word-form',
  suggestWordForms: '/ai/suggest-word-forms',
  ask: '/ai/ask',
} as const

/** Permission required by every AI endpoint (403 `Auth.Forbidden` otherwise). */
export const AI_PERMISSION = 'AiAssistant.Use'

/** AI assistant (1–10 s per call, rate limited): never call per keystroke. */
export const aiApi = {
  translateWord: (body: TranslateWordRequest, signal?: AbortSignal) =>
    apiClient.post<WordTranslation, TranslateWordRequest>(AI_ENDPOINTS.translateWord, body, {
      signal,
    }),

  checkWord: (body: CheckWordRequest, signal?: AbortSignal) =>
    apiClient.post<WordCheck, CheckWordRequest>(AI_ENDPOINTS.checkWord, body, { signal }),

  checkSentence: (body: CheckSentenceRequest, signal?: AbortSignal) =>
    apiClient.post<SentenceCheck, CheckSentenceRequest>(AI_ENDPOINTS.checkSentence, body, {
      signal,
    }),

  checkSense: (body: CheckSenseRequest, signal?: AbortSignal) =>
    apiClient.post<SenseCheck, CheckSenseRequest>(AI_ENDPOINTS.checkSense, body, { signal }),

  checkTranslation: (body: CheckTranslationRequest, signal?: AbortSignal) =>
    apiClient.post<TranslationCheck, CheckTranslationRequest>(AI_ENDPOINTS.checkTranslation, body, {
      signal,
    }),

  checkWordForm: (body: CheckWordFormRequest, signal?: AbortSignal) =>
    apiClient.post<WordFormCheck, CheckWordFormRequest>(AI_ENDPOINTS.checkWordForm, body, {
      signal,
    }),

  suggestWordForms: (body: SuggestWordFormsRequest, signal?: AbortSignal) =>
    apiClient.post<WordFormSuggestions, SuggestWordFormsRequest>(
      AI_ENDPOINTS.suggestWordForms,
      body,
      { signal },
    ),

  /** Free question about one input: never cached (a conversation). */
  ask: (body: AskAiRequest, signal?: AbortSignal) =>
    apiClient.post<AiAnswer, AskAiRequest>(AI_ENDPOINTS.ask, body, { signal }),
}

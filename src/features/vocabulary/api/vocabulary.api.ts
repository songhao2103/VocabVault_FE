import { apiClient, createResourceService, type ListParams } from '@/services'
import { buildUrl } from '@/utils/url'
import type {
  CreateRelationRequest,
  CreateWordRequest,
  ExampleRequest,
  FormRequest,
  PronunciationRequest,
  SenseRequest,
  Topic,
  TopicRequest,
  UpdateWordRequest,
  WordDetail,
  WordExample,
  WordForm,
  WordListFilters,
  WordPronunciation,
  WordRelation,
  WordSense,
  WordSummary,
} from '../types'

export const VOCABULARY_ENDPOINTS = {
  topics: '/topics',
  topic: '/topics/:topicId',
  words: '/words',
  word: '/words/:wordId',
  wordLearned: '/words/:wordId/learned',
  wordSenses: '/words/:wordId/senses',
  sense: '/word-senses/:senseId',
  senseExamples: '/word-senses/:senseId/examples',
  example: '/word-examples/:exampleId',
  wordForms: '/words/:wordId/forms',
  form: '/word-forms/:formId',
  formPronunciations: '/word-forms/:formId/pronunciations',
  pronunciation: '/word-pronunciations/:pronunciationId',
  wordRelations: '/words/:wordId/relations',
  relation: '/words/:wordId/relations/:relationId',
  wordTopics: '/words/:wordId/topics',
  wordTopic: '/words/:wordId/topics/:topicId',
} as const

const E = VOCABULARY_ENDPOINTS

const wordResource = createResourceService<
  WordSummary,
  CreateWordRequest,
  UpdateWordRequest,
  WordListFilters
>(E.words)

export const topicsApi = {
  list: (signal?: AbortSignal) => apiClient.get<Topic[]>(E.topics, { signal }),
  create: (body: TopicRequest) => apiClient.post<Topic, TopicRequest>(E.topics, body),
  update: (topicId: string, body: TopicRequest) =>
    apiClient.put<Topic, TopicRequest>(buildUrl(E.topic, { topicId }), body),
  remove: (topicId: string) => apiClient.delete<boolean>(buildUrl(E.topic, { topicId })),
}

export const wordsApi = {
  list: (params: ListParams<WordListFilters>, signal?: AbortSignal) =>
    wordResource.list(params, { signal }),

  getById: (wordId: string, signal?: AbortSignal) =>
    apiClient.get<WordDetail>(buildUrl(E.word, { wordId }), { signal }),

  create: (body: CreateWordRequest) => apiClient.post<WordDetail, CreateWordRequest>(E.words, body),

  update: (wordId: string, body: UpdateWordRequest) =>
    apiClient.put<WordDetail, UpdateWordRequest>(buildUrl(E.word, { wordId }), body),

  /** Returns the new state. */
  setLearned: (wordId: string, isLearned: boolean) =>
    apiClient.put<boolean, { isLearned: boolean }>(buildUrl(E.wordLearned, { wordId }), {
      isLearned,
    }),

  remove: (wordId: string) => apiClient.delete<boolean>(buildUrl(E.word, { wordId })),
}

/** Child resources of a word: senses, examples, forms, pronunciations, relations, topics. */
export const wordPartsApi = {
  createSense: (wordId: string, body: SenseRequest) =>
    apiClient.post<WordSense, SenseRequest>(buildUrl(E.wordSenses, { wordId }), body),
  updateSense: (senseId: string, body: SenseRequest) =>
    apiClient.put<WordSense, SenseRequest>(buildUrl(E.sense, { senseId }), body),
  deleteSense: (senseId: string) => apiClient.delete<boolean>(buildUrl(E.sense, { senseId })),

  createExample: (senseId: string, body: ExampleRequest) =>
    apiClient.post<WordExample, ExampleRequest>(buildUrl(E.senseExamples, { senseId }), body),
  updateExample: (exampleId: string, body: ExampleRequest) =>
    apiClient.put<WordExample, ExampleRequest>(buildUrl(E.example, { exampleId }), body),
  deleteExample: (exampleId: string) =>
    apiClient.delete<boolean>(buildUrl(E.example, { exampleId })),

  createForm: (wordId: string, body: FormRequest) =>
    apiClient.post<WordForm, FormRequest>(buildUrl(E.wordForms, { wordId }), body),
  updateForm: (formId: string, body: FormRequest) =>
    apiClient.put<WordForm, FormRequest>(buildUrl(E.form, { formId }), body),
  deleteForm: (formId: string) => apiClient.delete<boolean>(buildUrl(E.form, { formId })),

  createPronunciation: (formId: string, body: PronunciationRequest) =>
    apiClient.post<WordPronunciation, PronunciationRequest>(
      buildUrl(E.formPronunciations, { formId }),
      body,
    ),
  updatePronunciation: (pronunciationId: string, body: PronunciationRequest) =>
    apiClient.put<WordPronunciation, PronunciationRequest>(
      buildUrl(E.pronunciation, { pronunciationId }),
      body,
    ),
  deletePronunciation: (pronunciationId: string) =>
    apiClient.delete<boolean>(buildUrl(E.pronunciation, { pronunciationId })),

  createRelation: (wordId: string, body: CreateRelationRequest) =>
    apiClient.post<WordRelation, CreateRelationRequest>(
      buildUrl(E.wordRelations, { wordId }),
      body,
    ),
  deleteRelation: (wordId: string, relationId: string) =>
    apiClient.delete<boolean>(buildUrl(E.relation, { wordId, relationId })),

  /** Adds topics (never replaces). Returns every topic of the word afterwards. */
  assignTopics: (wordId: string, topicIds: string[]) =>
    apiClient.post<Topic[], { topicIds: string[] }>(buildUrl(E.wordTopics, { wordId }), {
      topicIds,
    }),
  unassignTopic: (wordId: string, topicId: string) =>
    apiClient.delete<boolean>(buildUrl(E.wordTopic, { wordId, topicId })),
}

export type WordPartsApi = typeof wordPartsApi

// Public API of the vocabulary feature (personal word book).
export { topicsApi, wordPartsApi, wordsApi } from './api/vocabulary.api'
export { AiErrorAlert } from './components/ai-error-alert'
export { FORM_TYPE_CONFIG, NEW_WORD_PATH, PART_OF_SPEECH_CONFIG, wordPath } from './constants'
export { useUnsavedChangesGuard } from './hooks/use-unsaved-changes-guard'
export { useTopics, useWord, useWords } from './hooks/use-vocabulary'
export { vocabularyNavItems } from './navigation'
export { vocabularyRoutes } from './routes'
export type {
  Accent,
  AudioAttribution,
  FormType,
  PartOfSpeech,
  Topic,
  WordDetail,
  WordSummary,
} from './types'

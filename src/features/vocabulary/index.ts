// Public API of the vocabulary feature (personal word book).
export { topicsApi, wordPartsApi, wordsApi } from './api/vocabulary.api'
export { useTopics, useWord, useWords } from './hooks/use-vocabulary'
export { vocabularyNavItems } from './navigation'
export { vocabularyRoutes } from './routes'
export type { Topic, WordDetail, WordSummary } from './types'

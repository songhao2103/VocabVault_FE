import type { AppError } from '@/services'

export const EXERCISE_ERROR_CODES = {
  questionNotFound: 'Exercise.QuestionNotFound',
  notEnoughWords: 'Exercise.NotEnoughWords',
} as const

/** The server state may differ from ours: the session has to be reloaded. */
export const mayBeOutdated = (error: AppError) =>
  error.kind === 'conflict' ||
  error.kind === 'timeout' ||
  error.kind === 'network' ||
  error.code === EXERCISE_ERROR_CODES.questionNotFound

export const isAiError = (error: AppError) => Boolean(error.code?.startsWith('Ai.'))

/** Field messages when there are some (`Validation.Failed`), the general one otherwise. */
export function getErrorText(error: AppError): string {
  const details = Object.values(error.fieldErrors ?? {}).flat()
  return details.length > 0 ? details.join(' ') : error.message
}

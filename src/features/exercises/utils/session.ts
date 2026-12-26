import type {
  AnswerDraft,
  AnswerRequest,
  CreateSessionRequest,
  ExerciseSession,
  ExerciseTypeInfo,
  Pair,
  Question,
  QuestionOf,
  QuestionResult,
  SessionDetail,
} from '../types'

export type QuestionStatus = 'unanswered' | 'correct' | 'wrong' | 'reported'

export function getQuestionStatus({ result }: Question): QuestionStatus {
  if (!result) return 'unanswered'
  if (result.isReported) return 'reported'
  return result.isCorrect ? 'correct' : 'wrong'
}

/** Questions left undone in a session ended early are not counted as wrong. */
export function getSessionScore(session: ExerciseSession) {
  const total =
    session.status === 'Completed'
      ? session.totalQuestions - session.reportedCount
      : session.answeredCount
  return {
    correct: session.correctCount,
    total,
    /** null when nothing counts (e.g. every question was reported). */
    percent: total > 0 ? Math.round((session.correctCount / total) * 100) : null,
  }
}

/** First unanswered question after `from`, going back to the start; -1 when none is left. */
export function findNextUnanswered(questions: Question[], from: number): number {
  for (let step = 1; step <= questions.length; step++) {
    const index = (from + step) % questions.length
    if (questions[index]?.result === null) return index
  }
  return -1
}

export type TypeLock = 'permission' | 'words' | null

export function getTypeLock(info: ExerciseTypeInfo): TypeLock {
  if (!info.isAllowed) return 'permission'
  return info.availableWords < info.minWords ? 'words' : null
}

/** The request to submit, or null while the answer is empty. */
export function toAnswerRequest(question: Question, draft: AnswerDraft): AnswerRequest | null {
  if (question.type === 'MatchPairs') {
    return draft.pairs.length > 0 ? { pairs: draft.pairs } : null
  }
  return draft.answer.trim() ? { answer: draft.answer } : null
}

/** Connects two items; whatever they were connected to is released. */
export const connectPair = (pairs: Pair[], next: Pair): Pair[] => [
  ...pairs.filter((pair) => pair.leftId !== next.leftId && pair.rightId !== next.rightId),
  next,
]

export interface PairReview {
  leftId: string
  word: string
  submitted: string | null
  expected: string | null
  isCorrect: boolean
}

/** Meanings are compared by text: two words may share the same one. */
export function reviewPairs({ content, result }: QuestionOf<'MatchPairs'>): PairReview[] {
  const textOf = (pairs: Pair[] | null | undefined, leftId: string) => {
    const rightId = pairs?.find((pair) => pair.leftId === leftId)?.rightId
    return content.right.find((item) => item.id === rightId)?.text ?? null
  }
  return content.left.map(({ id, text }) => {
    const submitted = textOf(result?.submitted?.pairs, id)
    const expected = textOf(result?.answerKey.pairs, id)
    return {
      leftId: id,
      word: text,
      submitted,
      expected,
      isCorrect: submitted !== null && submitted === expected,
    }
  })
}

/** The sentence with its main answer in the blank; null when either is missing. */
export function getFilledSentence(
  { content }: QuestionOf<'FillBlank'>,
  { answerKey }: QuestionResult,
): string | null {
  const answer = answerKey.acceptedAnswers?.[0]
  if (!answer || !/_{3,}/.test(content.sentence)) return null
  // A function: "$" has a special meaning in a replacement string.
  return content.sentence.replace(/_{3,}/, () => answer)
}

/** One line identifying a question in the result list. */
export function getQuestionTitle(question: Question): string {
  switch (question.type) {
    case 'Flashcard':
    case 'MeaningChoice':
    case 'WordForm':
    case 'MakeSentence':
      return question.content.word
    case 'MatchPairs':
      return question.content.left.map((item) => item.text).join(', ')
    case 'TypeWord':
      return question.content.meaning
    case 'Dictation':
      return question.result?.answerKey.acceptedAnswers?.[0] ?? 'Nghe và gõ lại'
    case 'FillBlank':
      return question.content.sentence
    case 'TranslateSentence':
      return question.content.vietnameseText
  }
}

/** The types picked for a mixed session are not returned: deduced from its questions. */
export function toSimilarRequest({ session, questions }: SessionDetail): CreateSessionRequest {
  return {
    types: session.type ? [session.type] : [...new Set(questions.map((item) => item.type))],
    topicId: session.topicId,
    count: session.requestedCount,
  }
}

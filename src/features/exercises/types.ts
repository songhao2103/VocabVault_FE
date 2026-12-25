/**
 * Exercises API contract (see docs/api/FE-EXERCISES-API.md).
 * The questions never contain the answer: it only comes in `Question.result`.
 */
import type { Accent, AudioAttribution, FormType, PartOfSpeech } from '@/features/vocabulary'

/** From the easiest to the hardest, like `GET /exercises/types`. */
export const EXERCISE_TYPES = [
  'Flashcard',
  'MeaningChoice',
  'MatchPairs',
  'TypeWord',
  'Dictation',
  'WordForm',
  'FillBlank',
  'TranslateSentence',
  'MakeSentence',
] as const
export type ExerciseType = (typeof EXERCISE_TYPES)[number]

export const SESSION_STATUSES = ['InProgress', 'Completed', 'Abandoned'] as const
export type SessionStatus = (typeof SESSION_STATUSES)[number]

export interface ExerciseTypeInfo {
  type: ExerciseType
  requiresAi: boolean
  /** false: the AI permission is missing. */
  isAllowed: boolean
  availableWords: number
  minWords: number
}

export interface ExerciseSession {
  id: string
  mode: 'Single' | 'Mixed'
  /** null when `mode` is `Mixed`. */
  type: ExerciseType | null
  topicId: string | null
  status: SessionStatus
  requestedCount: number
  /** May be lower than `requestedCount`. */
  totalQuestions: number
  /** Reported questions excluded. */
  answeredCount: number
  correctCount: number
  reportedCount: number
  createdAt: string
  completedAt: string | null
}

export interface TextOption {
  id: string
  text: string
}

export interface Pair {
  leftId: string
  rightId: string
}

export interface ExerciseContentMap {
  Flashcard: {
    word: string
    partOfSpeech: PartOfSpeech
    ipa?: string | null
    meaning: string
    englishDefinition?: string | null
    exampleEnglish?: string | null
    exampleVietnamese?: string | null
  }
  MeaningChoice: { word: string; partOfSpeech: PartOfSpeech; options: TextOption[] }
  MatchPairs: { left: TextOption[]; right: TextOption[] }
  TypeWord: { meaning: string; partOfSpeech: PartOfSpeech }
  Dictation: { audioUrl: string; accent: Accent }
  WordForm: { word: string; formType: FormType }
  /** The blank is `___`. */
  FillBlank: { sentence: string; meaning: string; partOfSpeech: PartOfSpeech }
  TranslateSentence: {
    vietnameseText: string
    requiredWord: string
    partOfSpeech: PartOfSpeech
    meaning: string
  }
  MakeSentence: { word: string; partOfSpeech: PartOfSpeech; meaning: string }
}

export interface AnswerKey {
  /** The first one is the main answer. */
  acceptedAnswers: string[] | null
  correctOptionId: string | null
  pairs: Pair[] | null
  sampleAnswer: string | null
  translation: string | null
  audioAttribution: AudioAttribution | null
}

export interface AnswerFeedback {
  grammarCorrect: boolean
  meaningCorrect: boolean
  wordUsedCorrectly: boolean
  correctedAnswer: string
  issues: { original: string; suggestion: string; explanation: string }[]
  comment: string
}

export interface QuestionResult {
  /** null when reported before being answered. */
  isCorrect: boolean | null
  /** 0 to 1. */
  score: number | null
  isReported: boolean
  submitted: { answer: string | null; pairs: Pair[] | null; skipped: boolean } | null
  answerKey: AnswerKey
  feedback: AnswerFeedback | null
  wordIds: string[]
  answeredAt: string | null
}

interface QuestionBase {
  id: string
  /** From 1. */
  order: number
  source: 'Vault' | 'Ai'
  /** null = not answered yet. */
  result: QuestionResult | null
}

export type QuestionOf<T extends ExerciseType> = {
  [K in T]: QuestionBase & { type: K; content: ExerciseContentMap[K] }
}[T]

/** Discriminated by `type`. */
export type Question = QuestionOf<ExerciseType>

export interface SessionDetail {
  session: ExerciseSession
  questions: Question[]
}

export interface CreateSessionRequest {
  /** Empty = every allowed type. */
  types: ExerciseType[]
  topicId: string | null
  count: number
}

export type AnswerRequest = { answer: string } | { pairs: Pair[] } | { skip: true }

/** Response of `answer` and `report`. */
export interface QuestionUpdate {
  question: Question
  session: ExerciseSession
}

export interface SessionFilters {
  type?: ExerciseType
  status?: SessionStatus
}

/** What the user typed / matched and has not submitted yet. */
export interface AnswerDraft {
  answer: string
  pairs: Pair[]
}

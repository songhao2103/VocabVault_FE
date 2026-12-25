import {
  ArrowLeftRight,
  Headphones,
  Keyboard,
  Languages,
  Layers,
  ListChecks,
  PenLine,
  Shapes,
  TextCursorInput,
  type LucideIcon,
} from 'lucide-react'
import type { AppBadgeVariant } from '@/components/common'
import type { AnswerDraft, ExerciseType, SessionStatus } from './types'

export const EXERCISE_PERMISSION = 'Exercise.Use'

export const EXERCISES_PATH = '/exercises'
export const EXERCISE_HISTORY_PATH = `${EXERCISES_PATH}/history`
export const sessionPath = (id: string) => `${EXERCISES_PATH}/sessions/${id}`

/** Generating and grading may call the AI: longer than the default timeout. */
export const AI_REQUEST_TIMEOUT_MS = 90_000

export const COUNT_LIMITS = { min: 1, max: 20, default: 10 } as const
export const ANSWER_MAX_LENGTH = 1000

export const EMPTY_DRAFT: AnswerDraft = { answer: '', pairs: [] }
export const FLASHCARD_ANSWERS = { remembered: 'remembered', forgotten: 'forgotten' } as const

export const EXERCISE_TYPE_CONFIG: Record<
  ExerciseType,
  { label: string; description: string; instruction: string; icon: LucideIcon }
> = {
  Flashcard: {
    label: 'Lật thẻ',
    description: 'Lật thẻ và tự đánh giá',
    instruction: 'Bạn có nhớ nghĩa của từ này không?',
    icon: Layers,
  },
  MeaningChoice: {
    label: 'Chọn nghĩa',
    description: 'Nhìn từ, chọn nghĩa đúng',
    instruction: 'Chọn nghĩa đúng của từ',
    icon: ListChecks,
  },
  MatchPairs: {
    label: 'Nối cặp',
    description: 'Nối từ với nghĩa',
    instruction: 'Bấm một từ rồi bấm nghĩa của nó. Bấm lại để bỏ nối.',
    icon: ArrowLeftRight,
  },
  TypeWord: {
    label: 'Gõ từ',
    description: 'Nhìn nghĩa, gõ từ tiếng Anh',
    instruction: 'Gõ từ tiếng Anh có nghĩa sau',
    icon: Keyboard,
  },
  Dictation: {
    label: 'Nghe viết',
    description: 'Nghe phát âm, gõ lại từ',
    instruction: 'Nghe và gõ lại từ bạn nghe được',
    icon: Headphones,
  },
  WordForm: {
    label: 'Chia dạng từ',
    description: 'Viết đúng dạng của từ',
    instruction: 'Viết dạng được yêu cầu của từ',
    icon: Shapes,
  },
  FillBlank: {
    label: 'Điền từ',
    description: 'Điền từ vào chỗ trống trong câu',
    instruction: 'Điền từ còn thiếu, đúng dạng trong câu',
    icon: TextCursorInput,
  },
  TranslateSentence: {
    label: 'Dịch câu',
    description: 'Dịch câu tiếng Việt sang tiếng Anh',
    instruction: 'Dịch câu sau sang tiếng Anh',
    icon: Languages,
  },
  MakeSentence: {
    label: 'Đặt câu',
    description: 'Đặt câu tiếng Anh với từ cho sẵn',
    instruction: 'Đặt một câu tiếng Anh có dùng từ sau',
    icon: PenLine,
  },
}

export const SESSION_STATUS_CONFIG: Record<
  SessionStatus,
  { label: string; badge: AppBadgeVariant }
> = {
  InProgress: { label: 'Đang làm', badge: 'info' },
  Completed: { label: 'Hoàn thành', badge: 'success' },
  Abandoned: { label: 'Kết thúc sớm', badge: 'secondary' },
}

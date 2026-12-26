import type { AppBadgeVariant } from '@/components/common'
import type { Option } from '@/types/common'
import {
  ACCENTS,
  FORM_TYPES,
  PARTS_OF_SPEECH,
  POPULARITY_LEVELS,
  RELATION_TYPES,
  type FormType,
  type PartOfSpeech,
  type Popularity,
  type RelationType,
  type SentenceIssueType,
  type TranslationAccuracy,
  type TranslationIssueType,
} from './types'

/** Backend permission codes checked by the menu and routes. */
export const VOCABULARY_PERMISSIONS = {
  view: 'Vocabulary.View',
  create: 'Vocabulary.Create',
} as const

export const WORDS_PATH = '/words'
/** The word list, filtered (see `WordTable`). */
export const UNLEARNED_WORDS_PATH = `${WORDS_PATH}?learned=false`
export const wordPath = (id: string) => `${WORDS_PATH}/${id}`
export const NEW_WORD_PATH = `${WORDS_PATH}/new`
export const AI_ASSISTANT_PATH = '/ai-assistant'

export const PART_OF_SPEECH_CONFIG: Record<PartOfSpeech, { label: string; short: string }> = {
  Noun: { label: 'Danh từ', short: 'n' },
  Verb: { label: 'Động từ', short: 'v' },
  Adjective: { label: 'Tính từ', short: 'adj' },
  Adverb: { label: 'Trạng từ', short: 'adv' },
  Pronoun: { label: 'Đại từ', short: 'pron' },
  Preposition: { label: 'Giới từ', short: 'prep' },
  Conjunction: { label: 'Liên từ', short: 'conj' },
  Interjection: { label: 'Thán từ', short: 'interj' },
  Determiner: { label: 'Từ hạn định', short: 'det' },
}

export const FORM_TYPE_CONFIG: Record<FormType, { label: string; hint: string }> = {
  Base: { label: 'Dạng gốc', hint: 'Mọi từ' },
  ThirdPersonSingular: { label: 'Ngôi 3 số ít (V-s/es)', hint: 'Động từ' },
  PastSimple: { label: 'Quá khứ (V2)', hint: 'Động từ' },
  PastParticiple: { label: 'Quá khứ phân từ (V3)', hint: 'Động từ' },
  PresentParticiple: { label: 'Hiện tại phân từ (V-ing)', hint: 'Động từ' },
  Singular: { label: 'Số ít', hint: 'Danh từ' },
  Plural: { label: 'Số nhiều', hint: 'Danh từ' },
  Positive: { label: 'Nguyên cấp', hint: 'Tính từ/trạng từ' },
  Comparative: { label: 'So sánh hơn', hint: 'Tính từ/trạng từ' },
  Superlative: { label: 'So sánh nhất', hint: 'Tính từ/trạng từ' },
}

export const RELATION_TYPE_CONFIG: Record<RelationType, { label: string; directed: boolean }> = {
  Synonym: { label: 'Đồng nghĩa', directed: false },
  Antonym: { label: 'Trái nghĩa', directed: false },
  Related: { label: 'Liên quan', directed: false },
  Derived: { label: 'Phái sinh', directed: true },
  Variant: { label: 'Biến thể chính tả', directed: false },
}

export const PART_OF_SPEECH_OPTIONS: Option<PartOfSpeech>[] = PARTS_OF_SPEECH.map((value) => ({
  value,
  label: `${PART_OF_SPEECH_CONFIG[value].label} (${PART_OF_SPEECH_CONFIG[value].short})`,
}))

export const POPULARITY_CONFIG: Record<Popularity, { label: string; badge: AppBadgeVariant }> = {
  5: { label: 'Rất phổ biến', badge: 'success' },
  4: { label: 'Phổ biến', badge: 'info' },
  3: { label: 'Khá phổ biến', badge: 'warning' },
  2: { label: 'Ít gặp', badge: 'secondary' },
  1: { label: 'Hiếm gặp', badge: 'outline' },
}

export const POPULARITY_OPTIONS: Option[] = POPULARITY_LEVELS.map((value) => ({
  value: String(value),
  label: POPULARITY_CONFIG[value].label,
}))

export const LEARNED_OPTIONS: Option[] = [
  { value: 'false', label: 'Chưa thuộc' },
  { value: 'true', label: 'Đã thuộc' },
]

export const FORM_TYPE_OPTIONS: Option<FormType>[] = FORM_TYPES.map((value) => ({
  value,
  label: FORM_TYPE_CONFIG[value].label,
  description: FORM_TYPE_CONFIG[value].hint,
}))

export const ACCENT_OPTIONS: Option[] = ACCENTS.map((value) => ({ value, label: value }))

export const RELATION_TYPE_OPTIONS: Option<RelationType>[] = RELATION_TYPES.map((value) => ({
  value,
  label: RELATION_TYPE_CONFIG[value].label,
}))

/** Server limits (mirrored in the form schema). */
export const LIMITS = {
  text: 200,
  note: 1000,
  meaning: 500,
  definition: 1000,
  exampleText: 1000,
  formText: 200,
  ipa: 200,
  search: 200,
  maxSenses: 50,
  maxForms: 50,
  topicName: 100,
  topicDescription: 500,
} as const

/** Backend `error.code` values the UI branches on. */
export const WORD_ERROR_CODES = {
  wordDuplicate: 'Word.Duplicate',
  baseExists: 'WordForm.BaseExists',
  relationDuplicate: 'WordRelation.Duplicate',
  topicDuplicate: 'Topic.Duplicate',
} as const

/** Labels + colors of `check-sentence` issues. `Style` is a suggestion, not an error. */
export const SENTENCE_ISSUE_CONFIG: Record<
  SentenceIssueType,
  { label: string; badge: AppBadgeVariant; highlight: string }
> = {
  Grammar: {
    label: 'Ngữ pháp',
    badge: 'destructive',
    highlight: 'bg-destructive/15 decoration-destructive',
  },
  Spelling: { label: 'Chính tả', badge: 'warning', highlight: 'bg-warning/20 decoration-warning' },
  WordChoice: { label: 'Dùng từ', badge: 'info', highlight: 'bg-info/15 decoration-info' },
  Punctuation: {
    label: 'Dấu câu',
    badge: 'secondary',
    highlight: 'bg-muted decoration-muted-foreground',
  },
  Style: {
    label: 'Gợi ý văn phong',
    badge: 'outline',
    highlight: 'bg-success/10 decoration-success decoration-dotted',
  },
}

/** Server limits of the AI endpoints. */
export const AI_LIMITS = { word: 100, context: 1000, sentence: 1000, targetWord: 100 } as const

export const TRANSLATION_ACCURACY_CONFIG: Record<
  TranslationAccuracy,
  { label: string; badge: AppBadgeVariant }
> = {
  Correct: { label: 'Dịch đúng', badge: 'success' },
  Acceptable: { label: 'Hiểu được nhưng chưa sát', badge: 'warning' },
  Incorrect: { label: 'Dịch sai nghĩa', badge: 'destructive' },
}

export const TRANSLATION_ISSUE_CONFIG: Record<
  TranslationIssueType,
  { label: string; badge: AppBadgeVariant; highlight: string }
> = {
  Meaning: {
    label: 'Sai nghĩa',
    badge: 'destructive',
    highlight: 'bg-destructive/15 decoration-destructive',
  },
  Missing: { label: 'Thiếu ý', badge: 'warning', highlight: '' },
  Extra: { label: 'Thừa ý', badge: 'warning', highlight: 'bg-warning/20 decoration-warning' },
  Grammar: { label: 'Ngữ pháp', badge: 'info', highlight: 'bg-info/15 decoration-info' },
  Unnatural: {
    label: 'Chưa tự nhiên',
    badge: 'outline',
    highlight: 'bg-success/10 decoration-success decoration-dotted',
  },
}

/** Limits of `POST /api/ai/ask`. */
export const ASK_AI_LIMITS = {
  question: 500,
  value: 1000,
  partOfSpeech: 50,
  meaning: 500,
  definition: 1000,
  example: 1000,
} as const

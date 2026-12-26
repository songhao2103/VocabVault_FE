/**
 * Personal Vocabulary API contract (see docs/api/vocab.md).
 * Every ID is a UUID string; dates are ISO 8601 UTC strings.
 */

export const PARTS_OF_SPEECH = [
  'Noun',
  'Verb',
  'Adjective',
  'Adverb',
  'Pronoun',
  'Preposition',
  'Conjunction',
  'Interjection',
  'Determiner',
] as const

/** Ordered as the server sorts `WordDetail.forms`. */
export const FORM_TYPES = [
  'Base',
  'ThirdPersonSingular',
  'PastSimple',
  'PastParticiple',
  'PresentParticiple',
  'Singular',
  'Plural',
  'Positive',
  'Comparative',
  'Superlative',
] as const

export const ACCENTS = ['US', 'UK'] as const
export const RELATION_TYPES = ['Synonym', 'Antonym', 'Related', 'Derived', 'Variant'] as const
export const AUDIO_SOURCES = ['Manual', 'ExternalApi', 'Generated'] as const

/** 5 = very common ... 1 = rare. */
export const POPULARITY_LEVELS = [5, 4, 3, 2, 1] as const

export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number]
export type FormType = (typeof FORM_TYPES)[number]
export type Accent = (typeof ACCENTS)[number]
export type RelationType = (typeof RELATION_TYPES)[number]
export type AudioSource = (typeof AUDIO_SOURCES)[number]
export type Popularity = (typeof POPULARITY_LEVELS)[number]

// ------------------------------------------------------------------ responses

export interface Topic {
  id: string
  name: string
  slug: string
  description: string | null
  /** Shared by every user and read-only; `false` = created by the current user. */
  isSystem: boolean
}

/** Body of `POST /api/topics` and `PUT /api/topics/{id}` (both fields always sent). */
export interface TopicRequest {
  name: string
  description: string | null
}

/** Item of `GET /api/words`. */
export interface WordSummary {
  id: string
  text: string
  slug: string
  note: string | null
  /** null: not rated yet. */
  popularity: Popularity | null
  /** Marked as learned by the user. */
  isLearned: boolean
  /** Distinct, in sense order. */
  partsOfSpeech: PartOfSpeech[]
  /** In sense order. */
  vietnameseMeanings: string[]
  createdAt: string
  updatedAt: string | null
}

export interface WordExample {
  id: string
  wordSenseId: string
  englishText: string
  vietnameseText: string | null
  note: string | null
}

export interface WordSense {
  id: string
  wordId: string
  partOfSpeech: PartOfSpeech
  vietnameseMeaning: string
  englishDefinition: string | null
  senseOrder: number
  note: string | null
  examples: WordExample[]
}

export interface AudioAttribution {
  author: string | null
  /** e.g. "CC BY-SA 3.0" */
  license: string
  licenseUrl: string | null
  /** Original page on Wikimedia Commons. */
  sourceUrl: string
}

export interface WordPronunciation {
  id: string
  wordFormId: string
  accent: Accent
  ipa: string
  /** Often null right after saving: the server looks for a recording in the background. */
  audioUrl: string | null
  audioSource: AudioSource | null
  /** Set when the server found the recording: the credits must be displayed. */
  audioAttribution: AudioAttribution | null
}

export interface WordForm {
  id: string
  wordId: string
  formType: FormType
  formText: string
  note: string | null
  pronunciations: WordPronunciation[]
}

export interface WordRelation {
  id: string
  relationType: RelationType
  /** The *other* word of the relation, seen from the word being viewed. */
  relatedWordId: string
  relatedWordText: string
  /** Only meaningful for `Derived`: true = the viewed word is the source. */
  isOutgoing: boolean
  note: string | null
}

export interface WordDetail {
  id: string
  text: string
  slug: string
  note: string | null
  /** null: not rated yet. */
  popularity: Popularity | null
  /** Marked as learned by the user. */
  isLearned: boolean
  createdAt: string
  updatedAt: string | null
  /** Sorted by senseOrder. */
  senses: WordSense[]
  /** Sorted by formType (FORM_TYPES order). */
  forms: WordForm[]
  /** Sorted by name. */
  topics: Topic[]
  relations: WordRelation[]
}

// ------------------------------------------------------------------- requests

export interface WordListFilters {
  topicId?: string
  partOfSpeech?: PartOfSpeech
  popularity?: Popularity
  /** Omitted: learned and not learned. */
  isLearned?: boolean
}

export interface ExampleRequest {
  englishText: string
  vietnameseText: string | null
  note: string | null
}

export interface SenseRequest {
  partOfSpeech: PartOfSpeech
  vietnameseMeaning: string
  englishDefinition: string | null
  /** null: appended (create) / unchanged (update). */
  senseOrder: number | null
  note: string | null
}

export interface FormRequest {
  formType: FormType
  formText: string
  note: string | null
}

export interface PronunciationRequest {
  accent: Accent
  ipa: string
  audioUrl: string | null
  audioSource: AudioSource | null
}

export interface CreateWordRequest {
  text: string
  note: string | null
  senses: (SenseRequest & { examples: ExampleRequest[] | null })[] | null
  forms: (FormRequest & { pronunciations: PronunciationRequest[] | null })[] | null
  topicIds: string[] | null
  /** null: rated by the server's AI (the request may take ~8s longer). */
  popularity: Popularity | null
}

export interface UpdateWordRequest {
  text: string
  note: string | null
  /** null: unchanged, or rated again by the server's AI when `text` changes. */
  popularity: Popularity | null
}

export interface CreateRelationRequest {
  targetWordId: string
  relationType: RelationType
  note: string | null
}

// ------------------------------------------------------------- AI assistant
// `POST /api/ai/*` (see docs/api/AI.md): learning helpers, nothing is written to the DB.

export type AiLanguage = 'en' | 'vi'

export interface TranslateWordRequest {
  text: string
  /** Default `en`. */
  sourceLanguage?: AiLanguage
  /** Default `vi`; must differ from `sourceLanguage`. */
  targetLanguage?: AiLanguage
  /** Sentence containing the word: the matching sense comes first. */
  context?: string
}

export interface AiPronunciation {
  /** `US` | `UK` (rarely something else: filter before saving). */
  accent: string
  ipa: string
}

export interface AiExample {
  /** Source language sentence. */
  source: string
  /** Target language sentence. */
  translation: string
}

export interface AiSense {
  /** Usually a `PartOfSpeech` (rarely outside the catalogue). */
  partOfSpeech: string
  /** Short meaning in the target language. */
  meaning: string
  /** English definition. */
  definition: string | null
  examples: AiExample[]
}

export interface WordTranslation {
  /** Base form, spelling fixed. */
  text: string
  sourceLanguage: string
  targetLanguage: string
  pronunciations: AiPronunciation[]
  /** At most 5, most common (or matching the context) first. */
  senses: AiSense[]
  /** Usage note in Vietnamese. */
  note: string | null
}

export interface CheckWordRequest {
  text: string
}

export interface WordCheck {
  isValid: boolean
  /** Always null when `isValid`. */
  correctedText: string | null
  suggestions: string[]
  partsOfSpeech: string[]
  explanation: string
}

export interface CheckSentenceRequest {
  sentence: string
  targetWord?: string
}

export const SENTENCE_ISSUE_TYPES = [
  'Grammar',
  'Spelling',
  'WordChoice',
  'Punctuation',
  'Style',
] as const
export type SentenceIssueType = (typeof SENTENCE_ISSUE_TYPES)[number]

export interface SentenceIssue {
  type: SentenceIssueType
  /** Wrong part of the original sentence (used for highlighting). */
  original: string
  suggestion: string
  explanation: string
}

export interface SentenceCheck {
  /** True when there is no issue except `Style` ones. */
  isCorrect: boolean
  correctedSentence: string
  issues: SentenceIssue[]
  /** null when no `targetWord` was sent. */
  targetWordUsedCorrectly: boolean | null
  targetWordFeedback: string | null
  /** Vietnamese translation of the corrected sentence. */
  translation: string
  feedback: string
}

export interface CheckSenseRequest {
  word: string
  partOfSpeech: PartOfSpeech
  vietnameseMeaning: string
  englishDefinition?: string
}

export interface SenseCheck {
  /** partOfSpeechCorrect && meaningCorrect && definitionCorrect !== false */
  isCorrect: boolean
  partOfSpeechCorrect: boolean
  /** Always in the catalogue; null when the part of speech is right. */
  suggestedPartOfSpeech: PartOfSpeech | null
  /** Synonyms / other wording still count as correct. */
  meaningCorrect: boolean
  /** May be set even when correct (closer wording): a hint, not an error. */
  suggestedMeaning: string | null
  /** null when no definition was sent. */
  definitionCorrect: boolean | null
  suggestedDefinition: string | null
  explanation: string
}

export interface CheckTranslationRequest {
  source: string
  translation: string
  sourceLanguage?: AiLanguage
  targetLanguage?: AiLanguage
  targetWord?: string
  /** Meaning of the sense holding the sentence. */
  targetMeaning?: string
}

export const TRANSLATION_ACCURACIES = ['Correct', 'Acceptable', 'Incorrect'] as const
export type TranslationAccuracy = (typeof TRANSLATION_ACCURACIES)[number]

export const TRANSLATION_ISSUE_TYPES = [
  'Meaning',
  'Missing',
  'Extra',
  'Grammar',
  'Unnatural',
] as const
export type TranslationIssueType = (typeof TRANSLATION_ISSUE_TYPES)[number]

export interface TranslationIssue {
  type: TranslationIssueType
  /** Part of the translation to highlight; empty for `Missing`. */
  original: string
  suggestion: string
  explanation: string
}

export interface TranslationCheck {
  /** accuracy === 'Correct' */
  isCorrect: boolean
  accuracy: TranslationAccuracy
  /** Always null when correct. */
  suggestedTranslation: string | null
  issues: TranslationIssue[]
  targetWordTranslatedCorrectly: boolean | null
  explanation: string
}

export interface CheckWordFormRequest {
  baseWord: string
  formType: FormType
  formText: string
}

export interface WordFormCheck {
  /** Always false when not applicable. */
  isCorrect: boolean
  /** false: this form type does not exist for the word (e.g. Comparative of "go"). */
  isApplicable: boolean
  correctedText: string | null
  explanation: string
}

export interface SuggestWordFormsRequest {
  text: string
  partsOfSpeech?: PartOfSpeech[]
}

export interface WordFormSuggestion {
  /** Never `Base`; may repeat (dreamed / dreamt). */
  formType: FormType
  formText: string
  pronunciations: { accent: Accent; ipa: string }[]
}

export interface WordFormSuggestions {
  forms: WordFormSuggestion[]
}

export const ASK_AI_FIELDS = [
  'Text',
  'PartOfSpeech',
  'VietnameseMeaning',
  'EnglishDefinition',
  'SenseNote',
  'ExampleEnglish',
  'ExampleVietnamese',
  'FormText',
  'Ipa',
  'WordNote',
  'General',
] as const
export type AskAiField = (typeof ASK_AI_FIELDS)[number]

export interface AskAiContext {
  partOfSpeech?: string
  vietnameseMeaning?: string
  englishDefinition?: string
  exampleEnglish?: string
}

export interface AskAiRequest {
  question: string
  field: AskAiField
  value?: string
  word?: string
  context?: AskAiContext
}

export interface AiAnswer {
  /** Plain text (keep line breaks, never render as HTML). */
  answer: string
  /** Value to put in the field; null when nothing to apply or off topic. */
  suggestedValue: string | null
  /** The question is not about learning English: `answer` is a refusal. */
  isOffTopic: boolean
}

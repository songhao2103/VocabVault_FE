import { z } from 'zod'
import { LIMITS } from '../constants'
import {
  ACCENTS,
  FORM_TYPES,
  PARTS_OF_SPEECH,
  type CreateWordRequest,
  type Popularity,
  type PronunciationRequest,
  type WordDetail,
  type WordPronunciation,
} from '../types'

/**
 * One form for the whole word (create and edit share it).
 * - Children carry `serverId` (not `id`: useFieldArray owns that key) once saved.
 * - `senseOrder` is not a field: it is the position in `senses` (drag to reorder).
 * - Field paths match the backend's validation keys after normalization
 *   (`Senses[0].Examples[1].EnglishText` → `senses.0.examples.1.englishText`).
 */

const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} không được để trống`).max(max, `${label} tối đa ${max} ký tự`)

const optional = (max: number) => z.string().trim().max(max, `Tối đa ${max} ký tự`)

/** Select stored as string ('' = nothing chosen), output narrowed to the enum. */
const requiredEnum = <const T extends readonly [string, ...string[]]>(values: T, label: string) =>
  z
    .string()
    .min(1, `Vui lòng chọn ${label}`)
    .pipe(z.enum(values, { error: `${label} không hợp lệ` }))

const exampleSchema = z.object({
  serverId: z.string().optional(),
  englishText: required('Câu tiếng Anh', LIMITS.exampleText),
  vietnameseText: optional(LIMITS.exampleText),
  note: optional(LIMITS.note),
})

const senseSchema = z.object({
  serverId: z.string().optional(),
  partOfSpeech: requiredEnum(PARTS_OF_SPEECH, 'từ loại'),
  vietnameseMeaning: required('Nghĩa tiếng Việt', LIMITS.meaning),
  englishDefinition: optional(LIMITS.definition),
  note: optional(LIMITS.note),
  examples: z.array(exampleSchema),
})

/** Audio is not a field: the server fills it in, at any time after saving. */
const pronunciationSchema = z.object({
  serverId: z.string().optional(),
  accent: requiredEnum(ACCENTS, 'giọng'),
  ipa: required('IPA', LIMITS.ipa),
})

const formVariantSchema = z.object({
  serverId: z.string().optional(),
  formType: requiredEnum(FORM_TYPES, 'loại dạng từ'),
  formText: required('Dạng từ', LIMITS.formText),
  note: optional(LIMITS.note),
  pronunciations: z.array(pronunciationSchema),
})

/** Select value meaning "not rated": the server's AI decides. */
export const AUTO_POPULARITY = 'auto'
const POPULARITY_VALUES = [AUTO_POPULARITY, '1', '2', '3', '4', '5'] as const
type PopularityValue = (typeof POPULARITY_VALUES)[number]

export const wordEditorSchema = z
  .object({
    text: required('Từ', LIMITS.text),
    note: optional(LIMITS.note),
    popularity: z.enum(POPULARITY_VALUES),
    senses: z.array(senseSchema).max(LIMITS.maxSenses, `Tối đa ${LIMITS.maxSenses} nghĩa`),
    forms: z.array(formVariantSchema).max(LIMITS.maxForms, `Tối đa ${LIMITS.maxForms} dạng từ`),
    topicIds: z.array(z.string()),
  })
  .superRefine((values, ctx) => {
    let baseSeen = false
    values.forms.forEach((form, index) => {
      if (form.formType !== 'Base') return
      if (baseSeen) {
        ctx.addIssue({
          code: 'custom',
          message: 'Mỗi từ chỉ có một dạng gốc (Base)',
          path: ['forms', index, 'formType'],
        })
      }
      baseSeen = true
    })
  })

export type WordEditorValues = z.input<typeof wordEditorSchema>
export type WordEditorOutput = z.output<typeof wordEditorSchema>
export type SenseValues = WordEditorValues['senses'][number]
export type ExampleValues = SenseValues['examples'][number]
export type FormVariantValues = WordEditorValues['forms'][number]
export type PronunciationValues = FormVariantValues['pronunciations'][number]

export type SenseOutput = WordEditorOutput['senses'][number]
export type ExampleOutput = SenseOutput['examples'][number]
export type FormVariantOutput = WordEditorOutput['forms'][number]
export type PronunciationOutput = FormVariantOutput['pronunciations'][number]

// -------------------------------------------------------------- empty values

export const emptyExample = (): ExampleValues => ({
  englishText: '',
  vietnameseText: '',
  note: '',
})

export const emptySense = (): SenseValues => ({
  partOfSpeech: '',
  vietnameseMeaning: '',
  englishDefinition: '',
  note: '',
  examples: [],
})

export const emptyPronunciation = (accent = ''): PronunciationValues => ({
  accent,
  ipa: '',
})

export const emptyFormVariant = (formType = '', formText = ''): FormVariantValues => ({
  formType,
  formText,
  note: '',
  pronunciations: [],
})

export const emptyWordEditorValues = (): WordEditorValues => ({
  text: '',
  note: '',
  popularity: AUTO_POPULARITY,
  senses: [emptySense()],
  forms: [],
  topicIds: [],
})

// ------------------------------------------------------------------- mappers

/** '' → null for optional API fields. */
export const nullable = <T extends string>(value: T | ''): T | null => (value === '' ? null : value)

export const toPopularityValue = (popularity: Popularity | null): PopularityValue =>
  popularity === null ? AUTO_POPULARITY : `${popularity}`

export const fromPopularityValue = (value: PopularityValue): Popularity | null =>
  value === AUTO_POPULARITY ? null : (Number(value) as Popularity)

export function toWordEditorValues(word: WordDetail): WordEditorValues {
  return {
    text: word.text,
    note: word.note ?? '',
    popularity: toPopularityValue(word.popularity),
    senses: [...word.senses]
      .sort((a, b) => a.senseOrder - b.senseOrder)
      .map((sense) => ({
        serverId: sense.id,
        partOfSpeech: sense.partOfSpeech,
        vietnameseMeaning: sense.vietnameseMeaning,
        englishDefinition: sense.englishDefinition ?? '',
        note: sense.note ?? '',
        examples: sense.examples.map((example) => ({
          serverId: example.id,
          englishText: example.englishText,
          vietnameseText: example.vietnameseText ?? '',
          note: example.note ?? '',
        })),
      })),
    forms: word.forms.map((form) => ({
      serverId: form.id,
      formType: form.formType,
      formText: form.formText,
      note: form.note ?? '',
      pronunciations: form.pronunciations.map((pronunciation) => ({
        serverId: pronunciation.id,
        accent: pronunciation.accent,
        ipa: pronunciation.ipa,
      })),
    })),
    topicIds: word.topics.map((topic) => topic.id),
  }
}

export const toSenseRequest = (sense: SenseOutput, index: number) => ({
  partOfSpeech: sense.partOfSpeech,
  vietnameseMeaning: sense.vietnameseMeaning,
  englishDefinition: nullable(sense.englishDefinition),
  senseOrder: index + 1,
  note: nullable(sense.note),
})

export const toExampleRequest = (example: ExampleOutput) => ({
  englishText: example.englishText,
  vietnameseText: nullable(example.vietnameseText),
  note: nullable(example.note),
})

export const toFormRequest = (form: FormVariantOutput) => ({
  formType: form.formType,
  formText: form.formText,
  note: nullable(form.note),
})

/** `saved`: server version, whose audio is sent back unchanged (null = automatic). */
export const toPronunciationRequest = (
  pronunciation: PronunciationOutput,
  saved?: WordPronunciation,
): PronunciationRequest => ({
  accent: pronunciation.accent,
  ipa: pronunciation.ipa,
  audioUrl: saved?.audioUrl ?? null,
  audioSource: saved?.audioSource ?? null,
})

/** Whole word in one request (`POST /api/words`, saved in a single transaction). */
export function toCreateWordRequest(values: WordEditorOutput): CreateWordRequest {
  return {
    text: values.text,
    note: nullable(values.note),
    senses: values.senses.map((sense, index) => ({
      ...toSenseRequest(sense, index),
      examples: sense.examples.map(toExampleRequest),
    })),
    forms: values.forms.map((form) => ({
      ...toFormRequest(form),
      pronunciations: form.pronunciations.map((item) => toPronunciationRequest(item)),
    })),
    topicIds: values.topicIds,
    popularity: fromPopularityValue(values.popularity),
  }
}

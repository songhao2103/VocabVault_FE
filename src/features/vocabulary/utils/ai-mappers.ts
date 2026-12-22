import { LIMITS } from '../constants'
import {
  emptyFormVariant,
  emptyPronunciation,
  type FormVariantValues,
  type SenseValues,
  type WordEditorValues,
} from '../schemas/word-editor.schema'
import {
  ACCENTS,
  PARTS_OF_SPEECH,
  type Accent,
  type PartOfSpeech,
  type WordFormSuggestion,
  type WordTranslation,
} from '../types'

export const isPartOfSpeech = (value: string): value is PartOfSpeech =>
  (PARTS_OF_SPEECH as readonly string[]).includes(value)

export const isAccent = (value: string): value is Accent =>
  (ACCENTS as readonly string[]).includes(value)

/** Only an English → Vietnamese result maps onto a word (AI.md §3.4). */
export const isEnToVi = (translation: WordTranslation) =>
  translation.sourceLanguage === 'en' && translation.targetLanguage === 'vi'

const clip = (value: string | null | undefined, max: number) => (value ?? '').trim().slice(0, max)
const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

const isBlankSense = (sense: SenseValues) =>
  !sense.serverId &&
  !sense.partOfSpeech &&
  !sense.vietnameseMeaning.trim() &&
  !sense.englishDefinition.trim() &&
  !sense.note.trim() &&
  sense.examples.length === 0

export interface MergeTranslationOptions {
  /** Replace the word text by the AI's (spelling-fixed) base form. Create mode only. */
  replaceText?: boolean
}

export interface MergeTranslationResult {
  values: WordEditorValues
  addedSenses: number
  addedPronunciations: number
  /** Senses whose part of speech is outside the catalogue: left empty for the user to pick. */
  unknownPartsOfSpeech: number
  textChanged: boolean
  noteFilled: boolean
}

/**
 * Merges a `translate-word` result into the editor values without ever
 * removing what the user (or the server) already has:
 * - blank placeholder senses are dropped, AI senses are appended unless the
 *   same part of speech + meaning already exists (max senses respected);
 * - the note is filled only when empty;
 * - pronunciations go to the `Base` form (created if missing), one per accent;
 *   accents outside the catalogue are skipped.
 */
export function mergeTranslation(
  current: WordEditorValues,
  translation: WordTranslation,
  { replaceText = false }: MergeTranslationOptions = {},
): MergeTranslationResult {
  const text =
    replaceText && translation.text.trim() && !sameText(translation.text, current.text)
      ? clip(translation.text, LIMITS.text)
      : current.text
  const textChanged = text !== current.text

  // ---- senses
  const senses = current.senses.filter((sense) => !isBlankSense(sense))
  let addedSenses = 0
  let unknownPartsOfSpeech = 0
  for (const aiSense of translation.senses) {
    if (senses.length >= LIMITS.maxSenses) break
    const meaning = clip(aiSense.meaning, LIMITS.meaning)
    if (!meaning) continue
    const partOfSpeech = isPartOfSpeech(aiSense.partOfSpeech) ? aiSense.partOfSpeech : ''
    const duplicate = senses.some(
      (sense) => sense.partOfSpeech === partOfSpeech && sameText(sense.vietnameseMeaning, meaning),
    )
    if (duplicate) continue
    if (!partOfSpeech) unknownPartsOfSpeech += 1
    senses.push({
      partOfSpeech,
      vietnameseMeaning: meaning,
      englishDefinition: clip(aiSense.definition, LIMITS.definition),
      note: '',
      examples: aiSense.examples
        .map((example) => ({
          englishText: clip(example.source, LIMITS.exampleText),
          vietnameseText: clip(example.translation, LIMITS.exampleText),
          note: '',
        }))
        .filter((example) => example.englishText),
    })
    addedSenses += 1
  }
  // Keep at least one (empty) sense to type into, as a new word starts with.
  if (senses.length === 0) senses.push(...current.senses.slice(0, 1))

  // ---- note
  const aiNote = clip(translation.note, LIMITS.note)
  const noteFilled = !current.note.trim() && Boolean(aiNote)
  const note = noteFilled ? aiNote : current.note

  // ---- pronunciations on the Base form
  const pronunciations = translation.pronunciations.filter(
    (pronunciation) => isAccent(pronunciation.accent) && pronunciation.ipa.trim(),
  )
  let forms = current.forms
  let addedPronunciations = 0
  if (pronunciations.length > 0) {
    let baseIndex = forms.findIndex((form) => form.formType === 'Base')
    if (baseIndex === -1 && forms.length < LIMITS.maxForms) {
      forms = [emptyFormVariant('Base', text.trim()), ...forms]
      baseIndex = 0
    }
    const base = forms[baseIndex]
    if (base) {
      const existing = new Set(base.pronunciations.map((item) => item.accent))
      const added = pronunciations
        .filter((pronunciation) => {
          if (existing.has(pronunciation.accent)) return false
          existing.add(pronunciation.accent)
          return true
        })
        .map((pronunciation) => ({
          ...emptyPronunciation(pronunciation.accent),
          ipa: clip(pronunciation.ipa, LIMITS.ipa),
        }))
      if (added.length > 0) {
        addedPronunciations = added.length
        forms = forms.map((form, index) =>
          index === baseIndex
            ? { ...form, pronunciations: [...form.pronunciations, ...added] }
            : form,
        )
      }
    }
  }

  return {
    values: { ...current, text, note, senses, forms },
    addedSenses,
    addedPronunciations,
    unknownPartsOfSpeech,
    textChanged,
    noteFilled,
  }
}

/**
 * Appends `suggest-word-forms` results to the editor forms (AI.md §2.11):
 * forms already present (same type + text, case-insensitive) are skipped,
 * `Base` is never added, the max number of forms is respected.
 */
export function mergeSuggestedForms(
  current: FormVariantValues[],
  suggestions: WordFormSuggestion[],
): { forms: FormVariantValues[]; added: number } {
  const key = (formType: string, formText: string) => `${formType}|${formText.trim().toLowerCase()}`
  const seen = new Set(current.map((form) => key(form.formType, form.formText)))
  const forms = [...current]
  let added = 0
  for (const suggestion of suggestions) {
    if (forms.length >= LIMITS.maxForms) break
    const formText = clip(suggestion.formText, LIMITS.formText)
    if (suggestion.formType === 'Base' || !formText) continue
    const id = key(suggestion.formType, formText)
    if (seen.has(id)) continue
    seen.add(id)
    const accents = new Set<string>()
    forms.push({
      ...emptyFormVariant(suggestion.formType, formText),
      pronunciations: suggestion.pronunciations
        .filter((item) => {
          if (!isAccent(item.accent) || !item.ipa.trim() || accents.has(item.accent)) return false
          accents.add(item.accent)
          return true
        })
        .map((item) => ({ ...emptyPronunciation(item.accent), ipa: clip(item.ipa, LIMITS.ipa) })),
    })
    added += 1
  }
  return { forms, added }
}

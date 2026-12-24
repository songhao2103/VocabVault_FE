import type { WordDetail, WordPronunciation } from '../types'
import type { PronunciationSource } from './play-pronunciation'

/** What to listen to for the word itself: its `Base` form, or its text read aloud. */
export function getWordPronunciations(word: WordDetail): (PronunciationSource & { ipa: string })[] {
  const base = word.forms.find((form) => form.formType === 'Base')
  if (!base?.pronunciations.length) {
    return [{ text: word.text, accent: 'US', audioUrl: null, ipa: '' }]
  }
  return base.pronunciations.map(({ accent, audioUrl, ipa }) => ({
    text: base.formText,
    accent,
    audioUrl,
    ipa,
  }))
}

/** The one played from the word list: a real recording wins over speech synthesis. */
export function getMainPronunciation(word: WordDetail): PronunciationSource | undefined {
  const items = getWordPronunciations(word)
  return items.find((item) => item.audioUrl) ?? items[0]
}

/** The server looks for audio in the background after a pronunciation is saved. */
export const hasMissingAudio = (word: WordDetail) =>
  word.forms.some((form) => form.pronunciations.some((item) => !item.audioUrl))

/**
 * Saved pronunciation behind an editor row, only while its audio still matches
 * what the row shows (unsaved spelling / accent changes make it obsolete).
 */
export function findSavedPronunciation(
  word: WordDetail | undefined,
  row: { serverId?: string; accent: string },
  formText: string,
): WordPronunciation | undefined {
  if (!row.serverId) return undefined
  for (const form of word?.forms ?? []) {
    const saved = form.pronunciations.find((item) => item.id === row.serverId)
    if (saved) {
      return saved.accent === row.accent && form.formText === formText.trim() ? saved : undefined
    }
  }
  return undefined
}

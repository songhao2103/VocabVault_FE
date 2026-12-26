import { useLoadWord } from '../hooks/use-vocabulary'
import type { WordSummary } from '../types'
import { getMainPronunciation } from '../utils/word-audio'
import { PronunciationButton } from './pronunciation-button'

export interface WordListenButtonProps {
  word: Pick<WordSummary, 'id' | 'text'>
  className?: string
}

/** Plays a word of a list. Summaries have no audio: the word is loaded on click. */
export function WordListenButton({ word, className }: WordListenButtonProps) {
  const loadWord = useLoadWord()
  return (
    <PronunciationButton
      source={async () => getMainPronunciation(await loadWord(word.id))}
      className={className}
      title="Nghe phát âm"
      aria-label={`Nghe phát âm "${word.text}"`}
    />
  )
}

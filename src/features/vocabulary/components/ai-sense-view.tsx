import type { ReactNode } from 'react'
import { AppBadge } from '@/components/common'
import { cn } from '@/lib/utils'
import { PART_OF_SPEECH_CONFIG } from '../constants'
import type { AiPronunciation, AiSense } from '../types'
import { isPartOfSpeech } from '../utils/ai-mappers'
import { SpeakButton } from './speak-button'

export function AiPartOfSpeech({ value }: { value: string }) {
  return (
    <AppBadge variant="secondary">
      {isPartOfSpeech(value) ? PART_OF_SPEECH_CONFIG[value].label : value}
    </AppBadge>
  )
}

export function AiPronunciations({ items }: { items: AiPronunciation[] }) {
  if (items.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={`${item.accent}-${item.ipa}`}
          className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm"
        >
          <span className="text-xs font-semibold text-muted-foreground">{item.accent}</span>
          <span className="font-mono">{item.ipa}</span>
        </span>
      ))}
    </div>
  )
}

export interface AiSenseViewProps {
  sense: AiSense
  /** Renders a sentence (e.g. with clickable words). Plain text by default. */
  renderSentence?: (sentence: string) => ReactNode
  /** Which side of the examples is in English (read aloud). */
  englishSide?: 'source' | 'translation'
  /** Extra controls next to the meaning. */
  meaningAction?: ReactNode
  highlighted?: boolean
  className?: string
}

/** One sense of a `translate-word` result: part of speech, meaning, definition, examples. */
export function AiSenseView({
  sense,
  renderSentence = (sentence) => sentence,
  englishSide = 'source',
  meaningAction,
  highlighted,
  className,
}: AiSenseViewProps) {
  return (
    <div
      className={cn(
        'grid gap-2 rounded-lg border p-3',
        highlighted && 'border-primary/40 bg-primary/5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <AiPartOfSpeech value={sense.partOfSpeech} />
        <span className="font-semibold">{sense.meaning}</span>
        {meaningAction}
      </div>
      {sense.definition && (
        <div className="flex items-start gap-1 text-sm text-muted-foreground">
          <p className="min-w-0">{sense.definition}</p>
          <SpeakButton text={sense.definition} label="định nghĩa" className="-my-0.5 shrink-0" />
        </div>
      )}
      {sense.examples.length > 0 && (
        <ul className="grid gap-1.5 border-l-2 pl-3">
          {sense.examples.map((example, index) => (
            <li key={index} className="flex items-start gap-1 text-sm">
              <div className="grid min-w-0">
                <span>{renderSentence(example.source)}</span>
                <span className="text-muted-foreground">{example.translation}</span>
              </div>
              <SpeakButton
                text={example[englishSide]}
                label={`câu ví dụ ${index + 1}`}
                className="-my-0.5 shrink-0"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

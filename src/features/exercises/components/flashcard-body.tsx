import { Check, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import { AppButton } from '@/components/common'
import { PART_OF_SPEECH_CONFIG, SpeakButton } from '@/features/vocabulary'
import { FLASHCARD_ANSWERS } from '../constants'
import type { QuestionOf } from '../types'

export interface FlashcardBodyProps {
  question: QuestionOf<'Flashcard'>
  /** false: answered or session over, both sides are shown. */
  editable: boolean
  submitting: boolean
  onAnswer: (answer: string) => void
}

export function FlashcardBody({ question, editable, submitting, onAnswer }: FlashcardBodyProps) {
  const [flipped, setFlipped] = useState(false)
  const { content } = question
  const showBack = flipped || !editable

  return (
    <div className="grid gap-4">
      <div className="grid min-h-48 content-center justify-items-center gap-3 rounded-xl border bg-muted/30 p-6 text-center">
        <span className="text-3xl font-semibold">{content.word}</span>
        <span className="text-sm text-muted-foreground">
          {PART_OF_SPEECH_CONFIG[content.partOfSpeech].label}
          {content.ipa && ` · ${content.ipa}`}
        </span>
        {showBack && (
          <div className="grid gap-2 border-t pt-3" aria-live="polite">
            <span className="text-xl font-medium text-primary">{content.meaning}</span>
            {content.englishDefinition && (
              <span className="text-sm text-muted-foreground">
                {content.englishDefinition}{' '}
                <SpeakButton
                  text={content.englishDefinition}
                  label="định nghĩa"
                  className="align-middle"
                />
              </span>
            )}
            {content.exampleEnglish && (
              <span className="text-sm">
                <span className="italic">{content.exampleEnglish}</span>{' '}
                <SpeakButton
                  text={content.exampleEnglish}
                  label="câu ví dụ"
                  className="align-middle"
                />
                {content.exampleVietnamese && (
                  <span className="block text-muted-foreground">{content.exampleVietnamese}</span>
                )}
              </span>
            )}
          </div>
        )}
      </div>
      {editable &&
        (flipped ? (
          <div className="grid grid-cols-2 gap-3">
            <AppButton
              variant="outline"
              size="lg"
              leftIcon={<X />}
              disabled={submitting}
              onClick={() => onAnswer(FLASHCARD_ANSWERS.forgotten)}
            >
              Chưa nhớ
            </AppButton>
            <AppButton
              size="lg"
              leftIcon={<Check />}
              disabled={submitting}
              onClick={() => onAnswer(FLASHCARD_ANSWERS.remembered)}
            >
              Đã nhớ
            </AppButton>
          </div>
        ) : (
          <AppButton autoFocus size="lg" leftIcon={<RotateCcw />} onClick={() => setFlipped(true)}>
            Lật thẻ
          </AppButton>
        ))}
    </div>
  )
}

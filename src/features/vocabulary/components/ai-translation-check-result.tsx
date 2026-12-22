import { ArrowRight } from 'lucide-react'
import { AppBadge } from '@/components/common'
import { TRANSLATION_ACCURACY_CONFIG, TRANSLATION_ISSUE_CONFIG } from '../constants'
import type { TranslationCheck } from '../types'
import { AiSuggestionRow } from './ai-suggestion-row'
import { HighlightedText } from './ai-highlighted-text'

export interface TranslationCheckResultProps {
  /** The translation that was checked. */
  translation: string
  result: TranslationCheck
  targetWord?: string
  /** Current value of the translation input (to show "Đã áp dụng"). */
  currentTranslation: string
  onApply: (value: string) => void
}

/** Result of `check-translation` (AI.md §2.10). */
export function TranslationCheckResult({
  translation,
  result,
  targetWord,
  currentTranslation,
  onApply,
}: TranslationCheckResultProps) {
  const accuracy = TRANSLATION_ACCURACY_CONFIG[result.accuracy]
  const highlighted = result.issues.filter((issue) => issue.original.trim() !== '')

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <AppBadge variant={accuracy?.badge ?? 'outline'}>
          {accuracy?.label ?? result.accuracy}
        </AppBadge>
        {result.targetWordTranslatedCorrectly !== null && targetWord && (
          <AppBadge variant={result.targetWordTranslatedCorrectly ? 'success' : 'warning'}>
            {result.targetWordTranslatedCorrectly
              ? `Dịch đúng nghĩa “${targetWord}”`
              : `Dịch chưa đúng nghĩa “${targetWord}”`}
          </AppBadge>
        )}
      </div>

      {highlighted.length > 0 && (
        <HighlightedText
          text={translation}
          issues={highlighted}
          config={TRANSLATION_ISSUE_CONFIG}
          mainIssue={(issue) => issue.type === 'Meaning'}
        />
      )}

      {result.issues.length > 0 && (
        <ul className="grid gap-1.5">
          {result.issues.map((issue, index) => (
            <li key={index} className="grid gap-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <AppBadge variant={TRANSLATION_ISSUE_CONFIG[issue.type]?.badge ?? 'outline'}>
                  {TRANSLATION_ISSUE_CONFIG[issue.type]?.label ?? issue.type}
                </AppBadge>
                {issue.original.trim() && (
                  <>
                    <span className="text-muted-foreground line-through">{issue.original}</span>
                    <ArrowRight className="size-3 text-muted-foreground" />
                  </>
                )}
                <span className="font-medium">{issue.suggestion}</span>
              </div>
              <span className="text-muted-foreground">{issue.explanation}</span>
            </li>
          ))}
        </ul>
      )}

      {result.suggestedTranslation && (
        <AiSuggestionRow
          label="Bản dịch đề xuất"
          correct={result.isCorrect}
          suggestion={result.suggestedTranslation}
          applied={currentTranslation.trim() === result.suggestedTranslation.trim()}
          onApply={() => result.suggestedTranslation && onApply(result.suggestedTranslation)}
        />
      )}
      <p className="text-muted-foreground">{result.explanation}</p>
    </div>
  )
}

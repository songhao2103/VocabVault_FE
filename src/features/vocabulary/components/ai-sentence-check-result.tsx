import { ArrowRight, CheckCircle2, CircleAlert, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppBadge } from '@/components/common'
import { cn } from '@/lib/utils'
import { SENTENCE_ISSUE_CONFIG } from '../constants'
import type { SentenceCheck } from '../types'
import { HighlightedText } from './ai-highlighted-text'
import { ClickableSentence } from './ai-context-lookup'
import { SpeakButton } from './speak-button'

export interface SentenceCheckResultProps {
  /** The sentence that was sent. */
  sentence: string
  result: SentenceCheck
  /** Word being practiced (shows the "used correctly" verdict). */
  targetWord?: string
  actions?: ReactNode
  /** Smaller layout for inline use (example rows). */
  compact?: boolean
}

/** Result of `check-sentence` (AI.md §3.6–3.8). */
export function SentenceCheckResult({
  sentence,
  result,
  targetWord,
  actions,
  compact,
}: SentenceCheckResultProps) {
  const errors = result.issues.filter((issue) => issue.type !== 'Style')
  const suggestions = result.issues.filter((issue) => issue.type === 'Style')
  const changed = result.correctedSentence.trim() !== sentence.trim()
  const fullyCorrect = result.isCorrect && result.targetWordUsedCorrectly !== false

  return (
    <div
      className={cn(
        'grid gap-3 rounded-lg border text-sm',
        compact ? 'p-3' : 'p-4',
        fullyCorrect ? 'border-success/40 bg-success/5' : 'border-warning/40 bg-warning/5',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        {result.isCorrect ? (
          <AppBadge variant="success" icon={<CheckCircle2 className="size-3" />}>
            Câu đúng
          </AppBadge>
        ) : (
          <AppBadge variant="destructive" icon={<CircleAlert className="size-3" />}>
            {errors.length > 0 ? `${errors.length} lỗi` : 'Có lỗi'}
          </AppBadge>
        )}
        {result.targetWordUsedCorrectly !== null && (
          <AppBadge variant={result.targetWordUsedCorrectly ? 'success' : 'warning'}>
            {result.targetWordUsedCorrectly
              ? `Dùng đúng từ “${targetWord ?? ''}”`
              : `Chưa dùng đúng từ “${targetWord ?? ''}”`}
          </AppBadge>
        )}
        {suggestions.length > 0 && (
          <AppBadge variant="outline">{suggestions.length} gợi ý văn phong</AppBadge>
        )}
        {/* Otherwise next to the corrected sentence below. */}
        {!changed && <SpeakButton text={result.correctedSentence} label="câu của bạn" />}
      </div>

      {result.issues.length > 0 && (
        <div className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Câu của bạn</span>
          <HighlightedText
            text={sentence}
            issues={result.issues}
            config={SENTENCE_ISSUE_CONFIG}
            mainIssue={(issue) => issue.type !== 'Style'}
          />
        </div>
      )}

      {result.issues.length > 0 && (
        <ul className="grid gap-2">
          {[...errors, ...suggestions].map((issue, index) => (
            <li key={index} className="grid gap-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <AppBadge variant={SENTENCE_ISSUE_CONFIG[issue.type].badge}>
                  {SENTENCE_ISSUE_CONFIG[issue.type].label}
                </AppBadge>
                <span className="text-muted-foreground line-through">{issue.original}</span>
                <ArrowRight className="size-3 text-muted-foreground" />
                <span className="font-medium">{issue.suggestion}</span>
              </div>
              <span className="text-muted-foreground">{issue.explanation}</span>
            </li>
          ))}
        </ul>
      )}

      {changed && (
        <div className="grid gap-1">
          <span className="text-xs font-medium text-muted-foreground">Câu đã sửa</span>
          <div className="flex items-start gap-1">
            <ClickableSentence
              sentence={result.correctedSentence}
              className="min-w-0 font-medium"
            />
            <SpeakButton
              text={result.correctedSentence}
              label="câu đã sửa"
              className="-my-0.5 shrink-0"
            />
          </div>
        </div>
      )}
      <div className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">Bản dịch</span>
        <span>{result.translation}</span>
      </div>

      {result.targetWordFeedback && (
        <p>
          <span className="font-medium">Về từ “{targetWord}”: </span>
          {result.targetWordFeedback}
        </p>
      )}
      {result.feedback && (
        <p className="flex gap-2 text-muted-foreground italic">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          {result.feedback}
        </p>
      )}
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

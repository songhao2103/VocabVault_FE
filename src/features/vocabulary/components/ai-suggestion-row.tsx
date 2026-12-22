import { Check, CircleAlert, Lightbulb, Wand2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppButton } from '@/components/common'
import { cn } from '@/lib/utils'

export interface AiSuggestionRowProps {
  label: ReactNode
  /** Verdict of the AI for this input. */
  correct: boolean
  /** Value proposed by the AI (null: nothing to apply). */
  suggestion?: ReactNode
  /** The suggestion is already in the input. */
  applied?: boolean
  onApply?: () => void
}

/**
 * One checked input: ✓ / ✗, the AI suggestion and "Áp dụng" (AI.md §2:
 * the button only appears when there is a suggestion, nothing is replaced
 * without the user's click).
 */
export function AiSuggestionRow({
  label,
  correct,
  suggestion,
  applied,
  onApply,
}: AiSuggestionRowProps) {
  const hasSuggestion = suggestion !== undefined && suggestion !== null && suggestion !== ''
  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-3">
      <span className="text-xs font-medium text-muted-foreground sm:pt-0.5">{label}</span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span
          className={cn(
            'inline-flex items-center gap-1 font-medium',
            correct ? 'text-success' : 'text-destructive',
          )}
        >
          {correct ? <Check className="size-4" /> : <CircleAlert className="size-4" />}
          {correct ? 'Đúng' : 'Chưa đúng'}
        </span>
        {hasSuggestion && (
          <>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              {correct && <Lightbulb className="size-3.5 text-warning" />}
              {correct ? 'Gợi ý sát hơn:' : 'Nên là:'}
            </span>
            <span className="font-medium">{suggestion}</span>
            {onApply &&
              (applied ? (
                <span className="text-xs text-success">Đã áp dụng</span>
              ) : (
                <AppButton size="xs" variant="outline" leftIcon={<Wand2 />} onClick={onApply}>
                  Áp dụng
                </AppButton>
              ))}
          </>
        )}
      </div>
    </div>
  )
}

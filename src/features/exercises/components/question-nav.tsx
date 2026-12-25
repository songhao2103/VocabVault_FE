import { cn } from '@/lib/utils'
import type { Question } from '../types'
import { getQuestionStatus, type QuestionStatus } from '../utils/session'

const STATUS: Record<QuestionStatus, { label: string; className: string }> = {
  unanswered: { label: 'chưa làm', className: 'bg-background hover:bg-accent' },
  correct: { label: 'đúng', className: 'border-success/50 bg-success/15 text-success' },
  wrong: {
    label: 'sai',
    className: 'border-destructive/50 bg-destructive/10 text-destructive',
  },
  reported: { label: 'đã báo lỗi', className: 'bg-muted text-muted-foreground line-through' },
}

export interface QuestionNavProps {
  questions: Question[]
  current: number
  onSelect: (index: number) => void
  disabled?: boolean
}

/** Progress of the session; any question can be opened in any order. */
export function QuestionNav({ questions, current, onSelect, disabled }: QuestionNavProps) {
  return (
    <nav aria-label="Các câu" className="flex flex-wrap gap-1.5">
      {questions.map((question, index) => {
        const { label, className } = STATUS[getQuestionStatus(question)]
        return (
          <button
            key={question.id}
            type="button"
            disabled={disabled}
            aria-label={`Câu ${index + 1}, ${label}`}
            aria-current={index === current ? 'step' : undefined}
            onClick={() => onSelect(index)}
            className={cn(
              'size-8 rounded-md border text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed',
              className,
              index === current && 'ring-2 ring-primary',
            )}
          >
            {index + 1}
          </button>
        )
      })}
    </nav>
  )
}

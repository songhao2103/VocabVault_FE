import { Check, X } from 'lucide-react'
import { useEffect, useEffectEvent, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { QuestionOf } from '../types'

export interface MeaningChoiceBodyProps {
  question: QuestionOf<'MeaningChoice'>
  value: string
  editable: boolean
  onChange: (optionId: string) => void
  onSubmit: () => void
}

/** Options picked with a click or the keys 1–4; Enter submits. */
export function MeaningChoiceBody({
  question,
  value,
  editable,
  onChange,
  onSubmit,
}: MeaningChoiceBodyProps) {
  const { options } = question.content
  const { result } = question
  const containerRef = useRef<HTMLDivElement>(null)
  const chosenId = result ? result.submitted?.answer : value

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (target.closest('input, textarea, [role="dialog"], [role="alertdialog"]')) return
    const option = /^[1-9]$/.test(event.key) ? options[Number(event.key) - 1] : undefined
    if (option) {
      event.preventDefault()
      onChange(option.id)
      return
    }
    // Other focused buttons ("Không biết"...) keep their own Enter.
    const onOptions = target === document.body || containerRef.current?.contains(target)
    if (event.key === 'Enter' && value && onOptions) {
      event.preventDefault()
      onSubmit()
    }
  })

  useEffect(() => {
    if (!editable) return
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [editable])

  return (
    <div ref={containerRef} role="radiogroup" aria-label="Các nghĩa" className="grid gap-2">
      {options.map((option, index) => {
        const chosen = option.id === chosenId
        const correct = result !== null && option.id === result.answerKey.correctOptionId
        const wrong = result !== null && chosen && !correct
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={chosen}
            disabled={!editable}
            onClick={() => onChange(option.id)}
            className={cn(
              'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
              editable && 'hover:bg-accent',
              chosen && !result && 'border-primary bg-primary/5',
              correct && 'border-success bg-success/10',
              wrong && 'border-destructive bg-destructive/10',
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded border text-xs text-muted-foreground">
              {index + 1}
            </span>
            <span className="flex-1">{option.text}</span>
            {correct && <Check className="size-4 text-success" aria-label="Đáp án đúng" />}
            {wrong && <X className="size-4 text-destructive" aria-label="Bạn đã chọn, sai" />}
          </button>
        )
      })}
    </div>
  )
}

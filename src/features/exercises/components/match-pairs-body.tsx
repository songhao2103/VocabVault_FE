import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Pair, QuestionOf } from '../types'
import { connectPair, reviewPairs } from '../utils/session'

export interface MatchPairsBodyProps {
  question: QuestionOf<'MatchPairs'>
  value: Pair[]
  editable: boolean
  onChange: (pairs: Pair[]) => void
}

type Side = 'left' | 'right'

const SIDES: { side: Side; key: keyof Pair; label: string }[] = [
  { side: 'left', key: 'leftId', label: 'Từ' },
  { side: 'right', key: 'rightId', label: 'Nghĩa' },
]

/** Click a word then its meaning (or the reverse); click a connected item to release it. */
export function MatchPairsBody({ question, value, editable, onChange }: MatchPairsBodyProps) {
  const [active, setActive] = useState<{ side: Side; id: string } | null>(null)
  const { content, result } = question

  if (result) return <PairsReview question={question} />

  const select = (side: Side, id: string) => {
    const key = side === 'left' ? 'leftId' : 'rightId'
    if (value.some((pair) => pair[key] === id)) {
      onChange(value.filter((pair) => pair[key] !== id))
      setActive(null)
    } else if (active && active.side !== side) {
      const next =
        side === 'left' ? { leftId: id, rightId: active.id } : { leftId: active.id, rightId: id }
      onChange(connectPair(value, next))
      setActive(null)
    } else {
      setActive(active?.id === id ? null : { side, id })
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6">
      {SIDES.map(({ side, key, label }) => (
        <div key={side} role="group" aria-label={label} className="grid content-start gap-2">
          {content[side].map((item) => {
            const pair = value.find((candidate) => candidate[key] === item.id)
            // Both ends of a pair show the same number.
            const number = pair
              ? content.left.findIndex((left) => left.id === pair.leftId) + 1
              : null
            const isActive = active?.side === side && active.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive || number !== null}
                disabled={!editable}
                onClick={() => select(side, item.id)}
                className={cn(
                  'flex min-h-12 items-center gap-2 rounded-lg border p-3 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  editable && 'hover:bg-accent',
                  number !== null && 'border-primary/50 bg-primary/5',
                  isActive && 'border-primary ring-2 ring-primary/40',
                )}
              >
                <span className="min-w-0 flex-1 break-words">{item.text}</span>
                {number !== null && (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    <span className="sr-only">Cặp số </span>
                    {number}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function PairsReview({ question }: { question: QuestionOf<'MatchPairs'> }) {
  const answered = question.result?.submitted != null
  return (
    <ul className="grid gap-2">
      {reviewPairs(question).map((pair) => (
        <li
          key={pair.leftId}
          className={cn(
            'flex items-start gap-3 rounded-lg border p-3 text-sm',
            answered &&
              (pair.isCorrect
                ? 'border-success/50 bg-success/5'
                : 'border-destructive/50 bg-destructive/5'),
          )}
        >
          {answered &&
            (pair.isCorrect ? (
              <Check className="mt-0.5 size-4 shrink-0 text-success" aria-label="Đúng" />
            ) : (
              <X className="mt-0.5 size-4 shrink-0 text-destructive" aria-label="Sai" />
            ))}
          <div className="grid min-w-0 gap-0.5">
            <span>
              <span className="font-semibold">{pair.word}</span>: {pair.expected}
            </span>
            {answered && !pair.isCorrect && (
              <span className="text-muted-foreground">
                {pair.submitted ? `Bạn đã nối: ${pair.submitted}` : 'Bạn chưa nối từ này'}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

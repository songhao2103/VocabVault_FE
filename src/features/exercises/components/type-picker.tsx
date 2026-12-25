import { Check, Lock, Sparkles } from 'lucide-react'
import { AppBadge } from '@/components/common'
import { cn } from '@/lib/utils'
import { EXERCISE_TYPE_CONFIG } from '../constants'
import type { ExerciseType, ExerciseTypeInfo } from '../types'
import { getTypeLock } from '../utils/session'

export interface TypePickerProps {
  types: ExerciseTypeInfo[]
  selected: ExerciseType[]
  onToggle: (type: ExerciseType) => void
  disabled?: boolean
}

function getHint(info: ExerciseTypeInfo) {
  const lock = getTypeLock(info)
  if (lock === 'permission') return 'Cần quyền dùng Trợ lý AI'
  if (lock === 'words') return `Cần ít nhất ${info.minWords} từ, hiện có ${info.availableWords}`
  return `${info.availableWords} từ`
}

/** Multiple choice of exercise types; a locked one says why. */
export function TypePicker({ types, selected, onToggle, disabled }: TypePickerProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {types.map((info) => {
        const { label, description, icon: Icon } = EXERCISE_TYPE_CONFIG[info.type]
        const locked = getTypeLock(info) !== null
        const checked = selected.includes(info.type)
        return (
          <button
            key={info.type}
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={label}
            disabled={locked || disabled}
            onClick={() => onToggle(info.type)}
            className={cn(
              'flex items-start gap-3 rounded-lg border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed',
              locked ? 'bg-muted/50 opacity-60' : 'hover:bg-accent',
              checked && 'border-primary bg-primary/5 hover:bg-primary/10',
            )}
          >
            <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
            <span className="grid min-w-0 flex-1 gap-1">
              <span className="flex items-center gap-2 font-medium">
                {label}
                {info.requiresAi && (
                  <AppBadge variant="secondary" icon={<Sparkles />}>
                    AI
                  </AppBadge>
                )}
              </span>
              <span className="text-sm text-muted-foreground">{description}</span>
              <span className="text-xs text-muted-foreground">{getHint(info)}</span>
            </span>
            {locked ? (
              <Lock className="size-4 shrink-0 text-muted-foreground" />
            ) : (
              checked && <Check className="size-4 shrink-0 text-primary" />
            )}
          </button>
        )
      })}
    </div>
  )
}

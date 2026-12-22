import { Check, SpellCheck } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { AppAlert, AppButton } from '@/components/common'
import { PART_OF_SPEECH_CONFIG } from '../constants'
import { useCheckWord } from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { isPartOfSpeech } from '../utils/ai-mappers'

/** Result of the spelling check (AI.md §3.5), under the word input. */
export function AiSpellingHint({
  checkedText,
  onDone,
}: {
  checkedText: string | null
  onDone: () => void
}) {
  const { control, setValue, getValues } = useWordEditorForm()
  const text = (useWatch({ control, name: 'text' }) ?? '').trim()
  const senses = useWatch({ control, name: 'senses' }) ?? []
  const [dismissed, setDismissed] = useState<string | null>(null)
  // Stale once the user types again: the query becomes idle (and is cancelled).
  const active = checkedText !== null && checkedText === text && dismissed !== checkedText
  const { data, isFetching } = useCheckWord(active ? { text: checkedText } : null)

  if (!active) return null
  if (isFetching && !data) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <SpellCheck className="size-3.5 animate-pulse" />
        AI đang kiểm tra chính tả...
      </p>
    )
  }
  // Errors are ignored here: the spelling hint is optional.
  if (!data) return null

  if (data.isValid) {
    // Suggest a part of speech for the first sense still without one.
    const blankIndex = senses.findIndex((sense) => !sense.partOfSpeech)
    const parts = data.partsOfSpeech.filter(isPartOfSpeech)
    if (blankIndex === -1 || parts.length === 0) return null
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Check className="size-3.5 text-success" />
        Đúng chính tả. Từ loại gợi ý cho nghĩa {blankIndex + 1}:
        {parts.map((part) => (
          <AppButton
            key={part}
            size="xs"
            variant="outline"
            onClick={() =>
              setValue(`senses.${blankIndex}.partOfSpeech`, part, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          >
            {PART_OF_SPEECH_CONFIG[part].label}
          </AppButton>
        ))}
      </div>
    )
  }

  const choices = [...new Set([data.correctedText, ...data.suggestions])].filter(
    (choice): choice is string => Boolean(choice?.trim()) && choice !== getValues('text').trim(),
  )
  const pick = (choice: string) => {
    setValue('text', choice, { shouldDirty: true, shouldValidate: true })
    onDone()
  }

  return (
    <AppAlert
      variant="warning"
      title={
        data.correctedText ? (
          <>
            Có phải bạn muốn nhập “<strong>{data.correctedText}</strong>”?
          </>
        ) : (
          'Từ này có thể sai chính tả'
        )
      }
      onClose={() => setDismissed(checkedText)}
      action={
        <div className="flex flex-wrap gap-1.5">
          {choices.map((choice) => (
            <AppButton key={choice} size="xs" variant="outline" onClick={() => pick(choice)}>
              {choice}
            </AppButton>
          ))}
          <AppButton size="xs" variant="ghost" onClick={() => setDismissed(checkedText)}>
            Giữ nguyên “{checkedText}”
          </AppButton>
        </div>
      }
    >
      {data.explanation}
    </AppAlert>
  )
}

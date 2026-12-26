import { MessageCircleQuestion } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppFloatingWindow, AppTooltip } from '@/components/common'
import { PART_OF_SPEECH_CONFIG } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import type { AskAiField } from '../types'
import { isPartOfSpeech } from '../utils/ai-mappers'
import { AiAskChat } from './ai-ask-chat'

/** String inputs of the word editor that can receive an AI suggestion. */
export type AskAiPath =
  | 'text'
  | 'note'
  | `senses.${number}.partOfSpeech`
  | `senses.${number}.vietnameseMeaning`
  | `senses.${number}.englishDefinition`
  | `senses.${number}.note`
  | `senses.${number}.examples.${number}.englishText`
  | `senses.${number}.examples.${number}.vietnameseText`
  | `forms.${number}.formText`
  | `forms.${number}.pronunciations.${number}.ipa`

export interface AiAskButtonProps {
  field: AskAiField
  /** Input the question is about (value sent, "Áp dụng" target). */
  path: AskAiPath
  /** Field label, shown in the popover title. */
  label: string
  /** Sense the input belongs to (its part of speech / meaning / definition go as context). */
  senseIndex?: number
  /** Example the input belongs to (its English sentence goes as context). */
  exampleIndex?: number
}

/**
 * "Hỏi AI" icon of one input: opens a small chat about it (AI.md §2.12) in a
 * floating window that stays open on outside clicks and can be dragged.
 */
export function AiAskButton({ field, path, label, senseIndex, exampleIndex }: AiAskButtonProps) {
  const { allowed } = useAiAccess()
  const { control, getValues, setValue } = useWordEditorForm()
  const currentValue = useWatch({ control, name: path as 'text' }) ?? ''
  const [open, setOpen] = useState(false)

  if (!allowed) return null

  const getContext = () => {
    const sense = senseIndex === undefined ? undefined : getValues(`senses.${senseIndex}`)
    const example = sense && exampleIndex !== undefined ? sense.examples[exampleIndex] : undefined
    return {
      value: getValues(path as 'text').trim() || undefined,
      word: getValues('text').trim() || undefined,
      context: sense
        ? {
            partOfSpeech: sense.partOfSpeech || undefined,
            vietnameseMeaning: sense.vietnameseMeaning,
            englishDefinition: sense.englishDefinition,
            exampleEnglish: example?.englishText,
          }
        : undefined,
    }
  }

  const apply = (value: string) =>
    setValue(path as 'text', value, { shouldDirty: true, shouldValidate: true })

  return (
    <AppFloatingWindow
      open={open}
      onOpenChange={setOpen}
      placement="bottom-end"
      width="26rem"
      title={
        <>
          Hỏi AI · <span className="text-muted-foreground">{label}</span>
        </>
      }
      trigger={
        <AppTooltip content="Hỏi AI về ô này">
          <AppButton
            size="icon-xs"
            variant="ghost"
            aria-label={`Hỏi AI về ô ${label}`}
            aria-expanded={open}
            className={open ? 'text-primary' : 'text-muted-foreground hover:text-primary'}
          >
            <MessageCircleQuestion />
          </AppButton>
        </AppTooltip>
      }
    >
      <div className="grid gap-3">
        {/* Mounted only while open: closing cancels a pending answer. */}
        <AiAskChat
          field={field}
          getContext={getContext}
          onApply={apply}
          currentValue={currentValue}
          canApply={field === 'PartOfSpeech' ? isPartOfSpeech : undefined}
        />
        {field === 'PartOfSpeech' && isPartOfSpeech(currentValue) && (
          <p className="text-xs text-muted-foreground">
            Đang chọn: {PART_OF_SPEECH_CONFIG[currentValue].label}
          </p>
        )}
      </div>
    </AppFloatingWindow>
  )
}

/** Puts the "Hỏi AI" icon (and other small buttons) at the right of an input's label row. */
export function AskAiField({ ask, children }: { ask: ReactNode; children: ReactNode }) {
  return (
    <div className="relative min-w-0">
      {children}
      <div className="absolute -top-1 right-0 flex items-center">{ask}</div>
    </div>
  )
}

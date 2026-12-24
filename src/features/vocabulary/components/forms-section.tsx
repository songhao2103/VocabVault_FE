import { AudioLines, Plus, Shapes, Trash2 } from 'lucide-react'
import { useFieldArray, useWatch } from 'react-hook-form'
import { AppButton, AppTooltip } from '@/components/common'
import { FormInput, FormSelect } from '@/components/form'
import { ACCENT_OPTIONS, FORM_TYPE_OPTIONS, LIMITS } from '../constants'
import { emptyFormVariant, emptyPronunciation } from '../schemas/word-editor.schema'
import type { WordDetail } from '../types'
import { findSavedPronunciation } from '../utils/word-audio'
import { AiAskButton, AskAiField } from './ai-ask-button'
import { AiSuggestFormsButton } from './ai-suggest-forms-button'
import { AiWordFormCheck } from './ai-word-form-check'
import { AudioAttribution } from './audio-attribution'
import { PronunciationButton } from './pronunciation-button'
import { SectionCard, SectionEmpty } from './section-card'
import { useWordEditorForm } from '../hooks/use-word-editor-form'

export interface FormsSectionProps {
  mode: 'create' | 'edit'
  /** Saved word (edit): holds the audio of its pronunciations. */
  word?: WordDetail
}

/** Inflected forms (went, gone...) and their pronunciations. */
export function FormsSection({ mode, word }: FormsSectionProps) {
  const { control, getValues } = useWordEditorForm()
  const { fields, append, remove } = useFieldArray({ control, name: 'forms' })
  const formTypes = (useWatch({ control, name: 'forms' }) ?? []).map((form) => form.formType)
  const hasBase = formTypes.includes('Base')

  return (
    <SectionCard
      icon={<Shapes />}
      title="Dạng từ & phát âm"
      description="Dạng biến đổi của từ (không tạo từ riêng). Phát âm gắn với từng dạng vì cùng cách viết có thể đọc khác nhau."
      id="word-forms"
      actions={
        <div className="flex flex-wrap gap-2">
          <AiSuggestFormsButton />
          {!hasBase && (
            <AppButton
              size="sm"
              variant="outline"
              leftIcon={<Plus />}
              disabled={fields.length >= LIMITS.maxForms}
              onClick={() =>
                append(emptyFormVariant('Base', getValues('text').trim()), {
                  focusName: `forms.${fields.length}.formText`,
                })
              }
            >
              Dạng gốc
            </AppButton>
          )}
          <AppButton
            size="sm"
            variant="outline"
            leftIcon={<Plus />}
            disabled={fields.length >= LIMITS.maxForms}
            onClick={() =>
              append(emptyFormVariant(), { focusName: `forms.${fields.length}.formType` })
            }
          >
            Thêm dạng từ
          </AppButton>
        </div>
      }
    >
      {fields.length === 0 && (
        <SectionEmpty>
          {mode === 'create'
            ? 'Chưa có dạng từ. Nếu không thêm dạng gốc, hệ thống tự tạo dạng gốc theo từ.'
            : 'Chưa có dạng từ nào.'}
        </SectionEmpty>
      )}

      <div className="grid gap-4">
        {fields.map((field, index) => {
          // `Base` is unique per word: offered only to the form holding it, or when none does.
          const baseTakenElsewhere = formTypes.some(
            (type, other) => type === 'Base' && other !== index,
          )
          const options = FORM_TYPE_OPTIONS.map((option) =>
            option.value === 'Base' && baseTakenElsewhere ? { ...option, disabled: true } : option,
          )
          return (
            <div key={field.id} className="grid gap-4 rounded-lg border p-4">
              <div className="grid gap-4 sm:grid-cols-[14rem_1fr_auto]">
                <FormSelect
                  control={control}
                  name={`forms.${index}.formType`}
                  label="Loại dạng"
                  required
                  options={options}
                  placeholder="Chọn loại"
                />
                <AskAiField
                  ask={
                    <AiAskButton
                      field="FormText"
                      path={`forms.${index}.formText`}
                      label={`Dạng từ ${index + 1}`}
                    />
                  }
                >
                  <FormInput
                    control={control}
                    name={`forms.${index}.formText`}
                    label="Dạng từ"
                    required
                    maxLength={LIMITS.formText}
                    placeholder="vd. went"
                    autoComplete="off"
                  />
                </AskAiField>
                <AppTooltip content="Xoá dạng từ (kèm phát âm)">
                  <AppButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Xoá dạng từ ${index + 1}`}
                    className="self-start text-destructive hover:text-destructive sm:mt-6"
                    onClick={() => remove(index)}
                  >
                    <Trash2 />
                  </AppButton>
                </AppTooltip>
              </div>
              <FormInput
                control={control}
                name={`forms.${index}.note`}
                label="Ghi chú"
                maxLength={LIMITS.note}
              />
              <AiWordFormCheck formIndex={index} onRemove={() => remove(index)} />
              <FormPronunciations formIndex={index} word={word} />
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}

function FormPronunciations({ formIndex, word }: { formIndex: number; word?: WordDetail }) {
  const { control } = useWordEditorForm()
  const { fields, append, remove } = useFieldArray({
    control,
    name: `forms.${formIndex}.pronunciations`,
  })
  const accents = (useWatch({ control, name: `forms.${formIndex}.pronunciations` }) ?? []).map(
    (item) => item.accent,
  )
  const nextAccent = ['US', 'UK'].find((accent) => !accents.includes(accent)) ?? ''

  return (
    <div className="grid gap-3 rounded-md bg-muted/30 p-3">
      <div className="flex items-center gap-2">
        <AudioLines className="size-4 text-muted-foreground" />
        <span className="text-sm font-medium">Phát âm</span>
        <span className="text-xs text-muted-foreground">({fields.length})</span>
        <AppButton
          size="xs"
          variant="ghost"
          className="ml-auto"
          leftIcon={<Plus />}
          onClick={() =>
            append(emptyPronunciation(nextAccent), {
              focusName: `forms.${formIndex}.pronunciations.${fields.length}.ipa`,
            })
          }
        >
          Thêm phát âm
        </AppButton>
      </div>

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid items-start gap-3 rounded-md border bg-background p-3 sm:grid-cols-[7rem_1fr_9.5rem_auto]"
        >
          <FormSelect
            control={control}
            name={`forms.${formIndex}.pronunciations.${index}.accent`}
            label="Giọng"
            required
            options={ACCENT_OPTIONS}
            placeholder="US/UK"
          />
          <AskAiField
            ask={
              <AiAskButton
                field="Ipa"
                path={`forms.${formIndex}.pronunciations.${index}.ipa`}
                label={`Phiên âm ${index + 1} (dạng từ ${formIndex + 1})`}
              />
            }
          >
            <FormInput
              control={control}
              name={`forms.${formIndex}.pronunciations.${index}.ipa`}
              label="IPA"
              required
              maxLength={LIMITS.ipa}
              placeholder="vd. /riːd/"
              autoComplete="off"
              className="[&_input]:font-mono"
            />
          </AskAiField>
          <PronunciationAudio formIndex={formIndex} index={index} word={word} />
          <AppButton
            variant="ghost"
            size="icon-sm"
            aria-label={`Xoá phát âm ${index + 1}`}
            className="text-destructive hover:text-destructive sm:mt-6"
            onClick={() => remove(index)}
          >
            <Trash2 />
          </AppButton>
        </div>
      ))}
    </div>
  )
}

/** Listen to one row: the saved recording, or the browser's voice. */
function PronunciationAudio({
  formIndex,
  index,
  word,
}: {
  formIndex: number
  index: number
  word?: WordDetail
}) {
  const { control } = useWordEditorForm()
  const formText = useWatch({ control, name: `forms.${formIndex}.formText` }) ?? ''
  const row = useWatch({ control, name: `forms.${formIndex}.pronunciations.${index}` })
  if (!row) return null

  const saved = findSavedPronunciation(word, row, formText)
  const audioUrl = saved?.audioUrl ?? null
  const text = formText.trim()
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium">Âm thanh</span>
      <div className="flex items-center gap-1">
        <PronunciationButton
          source={{ text, accent: row.accent === 'UK' ? 'UK' : 'US', audioUrl }}
          variant="outline"
          size="md"
          disabled={!text}
          title={audioUrl ? 'Nghe bản ghi âm' : 'Chưa có bản ghi âm: trình duyệt đọc'}
          aria-label={`Nghe phát âm ${index + 1} (dạng từ ${formIndex + 1})`}
        >
          {audioUrl ? 'Nghe' : 'Đọc máy'}
        </PronunciationButton>
        {saved?.audioUrl && saved.audioAttribution && (
          <AudioAttribution value={saved.audioAttribution} />
        )}
      </div>
    </div>
  )
}

import { AudioLines, Plus, Shapes, Trash2, Volume2 } from 'lucide-react'
import { useFieldArray, useWatch } from 'react-hook-form'
import { AppBadge, AppButton, AppTooltip } from '@/components/common'
import { FormInput, FormSelect } from '@/components/form'
import { ACCENT_OPTIONS, FORM_TYPE_OPTIONS, LIMITS } from '../constants'
import { emptyFormVariant, emptyPronunciation } from '../schemas/word-editor.schema'
import { AiAskButton, AskAiField } from './ai-ask-button'
import { AiSuggestFormsButton } from './ai-suggest-forms-button'
import { AiWordFormCheck } from './ai-word-form-check'
import { SectionCard, SectionEmpty } from './section-card'
import { useWordEditorForm } from '../hooks/use-word-editor-form'

export interface FormsSectionProps {
  mode: 'create' | 'edit'
}

/** Inflected forms (went, gone...) and their pronunciations. */
export function FormsSection({ mode }: FormsSectionProps) {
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
              <FormPronunciations formIndex={index} />
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}

function FormPronunciations({ formIndex }: { formIndex: number }) {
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
          className="grid items-start gap-3 rounded-md border bg-background p-3 sm:grid-cols-[7rem_1fr_minmax(9rem,12rem)_auto]"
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
          <AudioPlaceholder />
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

/** Reserved slot for audio (upload / play): not wired yet. */
function AudioPlaceholder() {
  return (
    <div className="grid gap-2">
      <span className="text-sm font-medium text-muted-foreground">Âm thanh</span>
      <div
        aria-disabled
        className="flex h-9 items-center gap-2 rounded-md border border-dashed px-3 text-sm text-muted-foreground"
      >
        <Volume2 className="size-4 shrink-0" />
        <span className="truncate">Audio</span>
        <AppBadge variant="outline" className="ml-auto">
          Sắp có
        </AppBadge>
      </div>
    </div>
  )
}

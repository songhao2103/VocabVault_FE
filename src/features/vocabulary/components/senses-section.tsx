import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Languages,
  MessageSquareQuote,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { useFieldArray, useWatch } from 'react-hook-form'
import { AppBadge, AppButton, AppTooltip } from '@/components/common'
import { FormInput, FormSelect, FormTextarea } from '@/components/form'
import { cn } from '@/lib/utils'
import { LIMITS, PART_OF_SPEECH_OPTIONS } from '../constants'
import { emptyExample, emptySense } from '../schemas/word-editor.schema'
import { AiAskButton, AskAiField, type AskAiPath } from './ai-ask-button'
import { AiExampleCheck } from './ai-example-check'
import { AiSenseCheck } from './ai-sense-check'
import { SectionCard, SectionEmpty } from './section-card'
import { SpeakButton } from './speak-button'
import { useWordEditorForm } from '../hooks/use-word-editor-form'

/**
 * Senses with their examples. Order = senseOrder: drag the handle (or use the
 * arrows) to reorder; the new order is saved with the word.
 */
export function SensesSection() {
  const { control } = useWordEditorForm()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'senses' })
  /** Index whose handle is pressed: only that card is draggable. */
  const [armed, setArmed] = useState<number | null>(null)
  const [dragging, setDragging] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)

  const endDrag = () => {
    setArmed(null)
    setDragging(null)
    setOver(null)
  }

  const dropOn = (event: DragEvent, index: number) => {
    event.preventDefault()
    if (dragging !== null && dragging !== index) move(dragging, index)
    endDrag()
  }

  return (
    <SectionCard
      icon={<Languages />}
      title="Nghĩa & ví dụ"
      description="Mỗi nghĩa gắn một từ loại; câu ví dụ gắn với từng nghĩa. Kéo để đổi thứ tự."
      id="word-senses"
      actions={
        <AppButton
          size="sm"
          variant="outline"
          leftIcon={<Plus />}
          disabled={fields.length >= LIMITS.maxSenses}
          onClick={() =>
            append(emptySense(), { focusName: `senses.${fields.length}.partOfSpeech` })
          }
        >
          Thêm nghĩa
        </AppButton>
      }
    >
      {fields.length === 0 && <SectionEmpty>Chưa có nghĩa nào.</SectionEmpty>}

      <ol className="grid gap-4">
        {fields.map((field, index) => (
          <li
            key={field.id}
            draggable={armed === index}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              setDragging(index)
            }}
            onDragOver={(event) => {
              if (dragging === null) return
              event.preventDefault()
              if (over !== index) setOver(index)
            }}
            onDrop={(event) => dropOn(event, index)}
            onDragEnd={endDrag}
            className={cn(
              'rounded-lg border bg-card transition-shadow',
              dragging === index && 'opacity-50',
              over === index && dragging !== index && 'ring-2 ring-primary',
            )}
          >
            <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2">
              <AppTooltip content="Kéo để đổi thứ tự">
                <button
                  type="button"
                  aria-label="Kéo để đổi thứ tự"
                  className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
                  onPointerDown={() => setArmed(index)}
                  onPointerUp={() => setArmed(null)}
                >
                  <GripVertical className="size-4" />
                </button>
              </AppTooltip>
              <AppBadge variant="outline">Nghĩa {index + 1}</AppBadge>
              <div className="ml-auto flex items-center gap-1">
                <AppButton
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Chuyển lên"
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  <ArrowUp />
                </AppButton>
                <AppButton
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Chuyển xuống"
                  disabled={index === fields.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  <ArrowDown />
                </AppButton>
                <AppTooltip content="Xoá nghĩa (kèm câu ví dụ)">
                  <AppButton
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Xoá nghĩa ${index + 1}`}
                    className="text-destructive hover:text-destructive"
                    onClick={() => remove(index)}
                  >
                    <Trash2 />
                  </AppButton>
                </AppTooltip>
              </div>
            </div>

            <div className="grid gap-4 p-4">
              <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                <AskAiField
                  ask={
                    <AiAskButton
                      field="PartOfSpeech"
                      path={`senses.${index}.partOfSpeech`}
                      label={`Từ loại (nghĩa ${index + 1})`}
                      senseIndex={index}
                    />
                  }
                >
                  <FormSelect
                    control={control}
                    name={`senses.${index}.partOfSpeech`}
                    label="Từ loại"
                    required
                    options={PART_OF_SPEECH_OPTIONS}
                    placeholder="Chọn từ loại"
                  />
                </AskAiField>
                <AskAiField
                  ask={
                    <AiAskButton
                      field="VietnameseMeaning"
                      path={`senses.${index}.vietnameseMeaning`}
                      label={`Nghĩa tiếng Việt (nghĩa ${index + 1})`}
                      senseIndex={index}
                    />
                  }
                >
                  <FormInput
                    control={control}
                    name={`senses.${index}.vietnameseMeaning`}
                    label="Nghĩa tiếng Việt"
                    required
                    maxLength={LIMITS.meaning}
                    placeholder="vd. Đọc"
                  />
                </AskAiField>
              </div>
              <AskAiField
                ask={
                  <>
                    <SpeakField
                      path={`senses.${index}.englishDefinition`}
                      label={`định nghĩa (nghĩa ${index + 1})`}
                    />
                    <AiAskButton
                      field="EnglishDefinition"
                      path={`senses.${index}.englishDefinition`}
                      label={`Định nghĩa tiếng Anh (nghĩa ${index + 1})`}
                      senseIndex={index}
                    />
                  </>
                }
              >
                <FormTextarea
                  control={control}
                  name={`senses.${index}.englishDefinition`}
                  label="Định nghĩa tiếng Anh"
                  rows={2}
                  maxLength={LIMITS.definition}
                  placeholder="vd. To look at and understand written words"
                />
              </AskAiField>
              <AskAiField
                ask={
                  <AiAskButton
                    field="SenseNote"
                    path={`senses.${index}.note`}
                    label={`Ghi chú (nghĩa ${index + 1})`}
                    senseIndex={index}
                  />
                }
              >
                <FormInput
                  control={control}
                  name={`senses.${index}.note`}
                  label="Ghi chú"
                  maxLength={LIMITS.note}
                />
              </AskAiField>
              <AiSenseCheck senseIndex={index} />
              <SenseExamples senseIndex={index} />
            </div>
          </li>
        ))}
      </ol>
    </SectionCard>
  )
}

/** Reads the current (maybe unsaved) value of an English input. */
function SpeakField({ path, label }: { path: AskAiPath; label: string }) {
  const { control } = useWordEditorForm()
  const text = useWatch({ control, name: path as 'text' })
  return <SpeakButton text={text} label={label} />
}

function SenseExamples({ senseIndex }: { senseIndex: number }) {
  const { control } = useWordEditorForm()
  const { fields, append, remove } = useFieldArray({
    control,
    name: `senses.${senseIndex}.examples`,
  })

  return (
    <div className="grid gap-3 rounded-md bg-muted/30 p-3">
      <div className="flex items-center gap-2">
        <MessageSquareQuote className="size-4 text-muted-foreground" />
        <span className="text-sm font-medium">Câu ví dụ</span>
        <span className="text-xs text-muted-foreground">({fields.length})</span>
        <AppButton
          size="xs"
          variant="ghost"
          className="ml-auto"
          leftIcon={<Plus />}
          onClick={() =>
            append(emptyExample(), {
              focusName: `senses.${senseIndex}.examples.${fields.length}.englishText`,
            })
          }
        >
          Thêm ví dụ
        </AppButton>
      </div>

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-[1fr_1fr_auto]"
        >
          <AskAiField
            ask={
              <>
                <SpeakField
                  path={`senses.${senseIndex}.examples.${index}.englishText`}
                  label={`câu ví dụ ${index + 1} (nghĩa ${senseIndex + 1})`}
                />
                <AiAskButton
                  field="ExampleEnglish"
                  path={`senses.${senseIndex}.examples.${index}.englishText`}
                  label={`Câu ví dụ ${index + 1} (tiếng Anh)`}
                  senseIndex={senseIndex}
                  exampleIndex={index}
                />
              </>
            }
          >
            <FormTextarea
              control={control}
              name={`senses.${senseIndex}.examples.${index}.englishText`}
              label="Tiếng Anh"
              required
              rows={2}
              maxLength={LIMITS.exampleText}
              placeholder="vd. I read books every day."
            />
          </AskAiField>
          <AskAiField
            ask={
              <AiAskButton
                field="ExampleVietnamese"
                path={`senses.${senseIndex}.examples.${index}.vietnameseText`}
                label={`Câu ví dụ ${index + 1} (tiếng Việt)`}
                senseIndex={senseIndex}
                exampleIndex={index}
              />
            }
          >
            <FormTextarea
              control={control}
              name={`senses.${senseIndex}.examples.${index}.vietnameseText`}
              label="Tiếng Việt"
              rows={2}
              maxLength={LIMITS.exampleText}
              placeholder="vd. Tôi đọc sách mỗi ngày."
            />
          </AskAiField>
          <AppButton
            variant="ghost"
            size="icon-sm"
            aria-label={`Xoá ví dụ ${index + 1}`}
            className="self-start text-destructive hover:text-destructive sm:mt-6"
            onClick={() => remove(index)}
          >
            <Trash2 />
          </AppButton>
          <FormInput
            control={control}
            name={`senses.${senseIndex}.examples.${index}.note`}
            label="Ghi chú"
            maxLength={LIMITS.note}
            className="sm:col-span-2"
          />
          <AiExampleCheck senseIndex={senseIndex} exampleIndex={index} />
        </div>
      ))}
    </div>
  )
}

import { CheckCircle2, CircleAlert, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppTooltip } from '@/components/common'
import { AI_LIMITS, FORM_TYPE_CONFIG } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { compactRequest, useCheckWordForm } from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { FORM_TYPES, type CheckWordFormRequest, type FormType } from '../types'
import { AiCheckPanel } from './ai-check-panel'

const isFormType = (value: string): value is FormType =>
  (FORM_TYPES as readonly string[]).includes(value)

/**
 * "Kiểm tra" of one inflected form (AI.md §2.11): is `formText` really the
 * `formType` of the word? Offers to fix the text or remove a non-applicable form.
 */
export function AiWordFormCheck({
  formIndex,
  onRemove,
}: {
  formIndex: number
  onRemove: () => void
}) {
  const { allowed } = useAiAccess()
  const { control, setValue } = useWordEditorForm()
  const path = `forms.${formIndex}` as const
  const baseWord = (useWatch({ control, name: 'text' }) ?? '').trim()
  const formType = useWatch({ control, name: `${path}.formType` }) ?? ''
  const formText = (useWatch({ control, name: `${path}.formText` }) ?? '').trim()
  const [request, setRequest] = useState<CheckWordFormRequest | null>(null)
  const { data, error, isFetching, refetch } = useCheckWordForm(request)

  if (!allowed) return null

  const missing = !baseWord
    ? 'Nhập từ trước'
    : !isFormType(formType)
      ? 'Chọn loại dạng trước'
      : !formText
        ? 'Nhập dạng từ trước'
        : baseWord.length > AI_LIMITS.word
          ? `Từ dài quá ${AI_LIMITS.word} ký tự`
          : null
  const check = () => {
    if (isFormType(formType)) setRequest(compactRequest({ baseWord, formType, formText }))
  }
  const stale =
    request !== null &&
    (request.baseWord !== baseWord ||
      request.formType !== formType ||
      request.formText !== formText)
  const typeLabel = isFormType(formType) ? FORM_TYPE_CONFIG[formType].label : 'dạng này'

  return (
    <div className="grid gap-2">
      {!request && (
        <AppTooltip content={missing ?? 'Kiểm tra dạng từ có đúng với từ gốc không'}>
          <span className="justify-self-start">
            <AppButton
              size="xs"
              variant="ghost"
              leftIcon={<Sparkles />}
              disabled={missing !== null}
              onClick={check}
            >
              Kiểm tra bằng AI
            </AppButton>
          </span>
        </AppTooltip>
      )}
      {request && (
        <AiCheckPanel
          title="AI kiểm tra dạng từ"
          pending={isFetching && !data}
          pendingText="AI đang kiểm tra dạng từ..."
          error={error}
          onRetry={() => void refetch()}
          onClose={() => setRequest(null)}
          stale={stale}
          onRecheck={missing ? undefined : check}
          tone={data?.isCorrect ? 'success' : 'warning'}
        >
          {data && (
            <>
              {!data.isApplicable ? (
                <div className="flex flex-wrap items-center gap-2">
                  <CircleAlert className="size-4 text-warning" />
                  <span>
                    “{baseWord}” không có {typeLabel.toLowerCase()}.
                  </span>
                  <AppButton
                    size="xs"
                    variant="outline"
                    className="text-destructive"
                    leftIcon={<Trash2 />}
                    onClick={onRemove}
                  >
                    Xoá dòng này
                  </AppButton>
                </div>
              ) : data.isCorrect ? (
                <span className="inline-flex items-center gap-1 font-medium text-success">
                  <CheckCircle2 className="size-4" />
                  Đúng là {typeLabel.toLowerCase()} của “{request.baseWord}”
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <CircleAlert className="size-4 text-destructive" />
                  <span>Chưa đúng.</span>
                  {data.correctedText && (
                    <>
                      <span className="text-muted-foreground">Nên là:</span>
                      <span className="font-medium">{data.correctedText}</span>
                      {formText === data.correctedText.trim() ? (
                        <span className="text-xs text-success">Đã áp dụng</span>
                      ) : (
                        <AppButton
                          size="xs"
                          variant="outline"
                          leftIcon={<Wand2 />}
                          onClick={() =>
                            setValue(`${path}.formText`, data.correctedText ?? '', {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                        >
                          Áp dụng
                        </AppButton>
                      )}
                    </>
                  )}
                </div>
              )}
              <p className="text-muted-foreground">{data.explanation}</p>
            </>
          )}
        </AiCheckPanel>
      )}
    </div>
  )
}

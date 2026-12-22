import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppTooltip } from '@/components/common'
import { AI_LIMITS, PART_OF_SPEECH_CONFIG } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { compactRequest, useCheckSense } from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import type { CheckSenseRequest } from '../types'
import { isPartOfSpeech } from '../utils/ai-mappers'
import { AiCheckPanel } from './ai-check-panel'
import { AiSuggestionRow } from './ai-suggestion-row'

/**
 * "Kiểm tra nghĩa bằng AI" (AI.md §2.9): part of speech, Vietnamese meaning
 * and English definition of one sense, each with "Áp dụng" when the AI has a
 * suggestion. The result stays until closed, so several suggestions can be applied.
 */
export function AiSenseCheck({ senseIndex }: { senseIndex: number }) {
  const { allowed } = useAiAccess()
  const { control, setValue } = useWordEditorForm()
  const path = `senses.${senseIndex}` as const
  const word = (useWatch({ control, name: 'text' }) ?? '').trim()
  const partOfSpeech = useWatch({ control, name: `${path}.partOfSpeech` }) ?? ''
  const meaning = (useWatch({ control, name: `${path}.vietnameseMeaning` }) ?? '').trim()
  const definition = (useWatch({ control, name: `${path}.englishDefinition` }) ?? '').trim()
  const [request, setRequest] = useState<CheckSenseRequest | null>(null)
  const { data, error, isFetching, refetch } = useCheckSense(request)

  if (!allowed) return null

  const missing = !word
    ? 'Nhập từ trước'
    : !isPartOfSpeech(partOfSpeech)
      ? 'Chọn từ loại trước'
      : !meaning
        ? 'Nhập nghĩa tiếng Việt trước'
        : word.length > AI_LIMITS.word
          ? `Từ dài quá ${AI_LIMITS.word} ký tự`
          : null

  const buildRequest = (): CheckSenseRequest | null =>
    isPartOfSpeech(partOfSpeech)
      ? compactRequest({
          word,
          partOfSpeech,
          vietnameseMeaning: meaning,
          englishDefinition: definition || undefined,
        })
      : null
  const check = () => setRequest(buildRequest())

  const stale =
    request !== null &&
    (request.word !== word ||
      request.partOfSpeech !== partOfSpeech ||
      request.vietnameseMeaning !== meaning ||
      (request.englishDefinition ?? '') !== definition)

  const apply = (
    field: 'partOfSpeech' | 'vietnameseMeaning' | 'englishDefinition',
    value: string,
  ) => setValue(`${path}.${field}`, value, { shouldDirty: true, shouldValidate: true })

  return (
    <div className="grid gap-2">
      {!request && (
        <AppTooltip content={missing ?? 'Kiểm tra từ loại, nghĩa và định nghĩa'}>
          <span className="justify-self-start">
            <AppButton
              size="xs"
              variant="ghost"
              leftIcon={<Sparkles />}
              disabled={missing !== null}
              onClick={check}
            >
              Kiểm tra nghĩa bằng AI
            </AppButton>
          </span>
        </AppTooltip>
      )}
      {request && (
        <AiCheckPanel
          title="AI kiểm tra nghĩa"
          pending={isFetching && !data}
          pendingText="AI đang kiểm tra nghĩa..."
          error={error}
          onRetry={() => void refetch()}
          onClose={() => setRequest(null)}
          stale={stale}
          onRecheck={missing ? undefined : check}
          tone={data?.isCorrect ? 'success' : 'warning'}
        >
          {data && (
            <>
              <AiSuggestionRow
                label="Từ loại"
                correct={data.partOfSpeechCorrect}
                suggestion={
                  data.suggestedPartOfSpeech &&
                  PART_OF_SPEECH_CONFIG[data.suggestedPartOfSpeech]?.label
                }
                applied={partOfSpeech === data.suggestedPartOfSpeech}
                onApply={() =>
                  data.suggestedPartOfSpeech && apply('partOfSpeech', data.suggestedPartOfSpeech)
                }
              />
              <AiSuggestionRow
                label="Nghĩa tiếng Việt"
                correct={data.meaningCorrect}
                suggestion={data.suggestedMeaning}
                applied={meaning === data.suggestedMeaning?.trim()}
                onApply={() =>
                  data.suggestedMeaning && apply('vietnameseMeaning', data.suggestedMeaning)
                }
              />
              {data.definitionCorrect !== null && (
                <AiSuggestionRow
                  label="Định nghĩa tiếng Anh"
                  correct={data.definitionCorrect}
                  suggestion={data.suggestedDefinition}
                  applied={definition === data.suggestedDefinition?.trim()}
                  onApply={() =>
                    data.suggestedDefinition && apply('englishDefinition', data.suggestedDefinition)
                  }
                />
              )}
              <p className="text-muted-foreground">{data.explanation}</p>
            </>
          )}
        </AiCheckPanel>
      )}
    </div>
  )
}

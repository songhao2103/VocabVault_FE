import { Languages, Sparkles, Wand2, X } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppTooltip } from '@/components/common'
import { AI_LIMITS } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import {
  compactRequest,
  normalizeCheckSentenceRequest,
  useCheckSentence,
  useCheckTranslation,
} from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import type { CheckSentenceRequest, CheckTranslationRequest } from '../types'
import { AiCheckPanel } from './ai-check-panel'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'
import { SentenceCheckResult } from './ai-sentence-check-result'
import { TranslationCheckResult } from './ai-translation-check-result'

/**
 * AI tools of one example sentence:
 * - "Kiểm tra câu" (AI.md §2.8): grammar of the English sentence;
 * - "Kiểm tra bản dịch" (§2.10): the Vietnamese translation of it.
 */
export function AiExampleCheck({
  senseIndex,
  exampleIndex,
}: {
  senseIndex: number
  exampleIndex: number
}) {
  const { allowed } = useAiAccess()
  const { control, getValues, setValue } = useWordEditorForm()
  const path = `senses.${senseIndex}.examples.${exampleIndex}` as const
  const englishText = (useWatch({ control, name: `${path}.englishText` }) ?? '').trim()
  const vietnameseText = (useWatch({ control, name: `${path}.vietnameseText` }) ?? '').trim()
  const meaning = (
    useWatch({ control, name: `senses.${senseIndex}.vietnameseMeaning` }) ?? ''
  ).trim()
  const word = (useWatch({ control, name: 'text' }) ?? '').trim()
  const [sentenceRequest, setSentenceRequest] = useState<CheckSentenceRequest | null>(null)
  const [translationRequest, setTranslationRequest] = useState<CheckTranslationRequest | null>(null)
  // The sentence result belongs to the sentence that was sent: editing it hides (and cancels) it.
  const activeSentence =
    sentenceRequest !== null && sentenceRequest.sentence === englishText ? sentenceRequest : null
  const sentence = useCheckSentence(activeSentence)
  const translation = useCheckTranslation(translationRequest)

  if (!allowed) return null

  const targetWord = word && word.length <= AI_LIMITS.targetWord ? word : undefined
  const sentenceTooLong = englishText.length > AI_LIMITS.sentence
  const translationMissing = !englishText
    ? 'Nhập câu tiếng Anh trước'
    : !vietnameseText
      ? 'Nhập bản dịch tiếng Việt trước'
      : sentenceTooLong || vietnameseText.length > AI_LIMITS.sentence
        ? `Câu dài quá ${AI_LIMITS.sentence} ký tự`
        : null

  const checkSentence = () =>
    setSentenceRequest(normalizeCheckSentenceRequest({ sentence: englishText, targetWord }))
  const checkTranslation = () =>
    setTranslationRequest(
      compactRequest({
        source: englishText,
        translation: vietnameseText,
        targetWord,
        targetMeaning: meaning.slice(0, 500) || undefined,
      }),
    )
  const translationStale =
    translationRequest !== null &&
    (translationRequest.source !== englishText || translationRequest.translation !== vietnameseText)

  const options = { shouldDirty: true, shouldValidate: true } as const
  const useCorrected = () => {
    if (!sentence.data) return
    setValue(`${path}.englishText`, sentence.data.correctedSentence, options)
    if (!getValues(`${path}.vietnameseText`).trim()) {
      setValue(`${path}.vietnameseText`, sentence.data.translation, options)
    }
    setSentenceRequest(null)
  }

  const sentenceData = sentence.data
  const changed =
    sentenceData !== undefined && sentenceData.correctedSentence.trim() !== englishText

  return (
    <div className="grid gap-2 sm:col-span-3">
      <div className="flex flex-wrap gap-1">
        {!activeSentence && (
          <AppButton
            size="xs"
            variant="ghost"
            leftIcon={<Sparkles />}
            disabled={!englishText || sentenceTooLong}
            onClick={checkSentence}
          >
            Kiểm tra câu bằng AI
          </AppButton>
        )}
        {!translationRequest && (
          <AppTooltip content={translationMissing ?? 'AI chấm bản dịch tiếng Việt của câu này'}>
            <span>
              <AppButton
                size="xs"
                variant="ghost"
                leftIcon={<Languages />}
                disabled={translationMissing !== null}
                onClick={checkTranslation}
              >
                Kiểm tra bản dịch
              </AppButton>
            </span>
          </AppTooltip>
        )}
      </div>

      {activeSentence && (
        <>
          {sentence.isFetching && !sentenceData && (
            <AiPending text="AI đang kiểm tra câu..." onCancel={() => setSentenceRequest(null)} />
          )}
          {sentence.error && (
            <AiErrorAlert
              error={sentence.error}
              onRetry={() => void sentence.refetch()}
              retrying={sentence.isFetching}
            />
          )}
          {sentenceData && (
            <SentenceCheckResult
              compact
              sentence={activeSentence.sentence}
              result={sentenceData}
              targetWord={activeSentence.targetWord}
              actions={
                <>
                  {changed && (
                    <AppButton size="xs" leftIcon={<Wand2 />} onClick={useCorrected}>
                      Dùng câu đã sửa
                    </AppButton>
                  )}
                  {!changed && !vietnameseText && (
                    <AppButton
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        setValue(`${path}.vietnameseText`, sentenceData.translation, options)
                      }
                    >
                      Điền bản dịch
                    </AppButton>
                  )}
                  <AppButton
                    size="xs"
                    variant="ghost"
                    leftIcon={<X />}
                    onClick={() => setSentenceRequest(null)}
                  >
                    Đóng
                  </AppButton>
                </>
              }
            />
          )}
        </>
      )}

      {translationRequest && (
        <AiCheckPanel
          title="AI kiểm tra bản dịch"
          pending={translation.isFetching && !translation.data}
          pendingText="AI đang kiểm tra bản dịch..."
          error={translation.error}
          onRetry={() => void translation.refetch()}
          onClose={() => setTranslationRequest(null)}
          stale={translationStale}
          onRecheck={translationMissing ? undefined : checkTranslation}
          tone={translation.data?.isCorrect ? 'success' : 'warning'}
        >
          {translation.data && (
            <TranslationCheckResult
              translation={translationRequest.translation}
              result={translation.data}
              targetWord={translationRequest.targetWord}
              currentTranslation={vietnameseText}
              onApply={(value) => setValue(`${path}.vietnameseText`, value, options)}
            />
          )}
        </AiCheckPanel>
      )}
    </div>
  )
}

import { SpellCheck } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { AppButton, AppInput, AppTextarea } from '@/components/common'
import { AI_LIMITS } from '../constants'
import { normalizeCheckSentenceRequest, useCheckSentence } from '../hooks/use-ai'
import type { CheckSentenceRequest, SentenceCheck } from '../types'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'
import { SentenceCheckResult } from './ai-sentence-check-result'

export interface AiSentenceCheckerProps {
  /**
   * Practice mode (AI.md §3.6): the word to use, fixed by the caller.
   * Omitted: free check (§3.7) with an optional "từ cần luyện" input.
   */
  targetWord?: string
  placeholder?: string
  /** Extra buttons under a result (e.g. "Lưu câu này làm ví dụ"). */
  resultActions?: (result: SentenceCheck, request: CheckSentenceRequest) => ReactNode
  compact?: boolean
}

/**
 * Sentence + "Chấm câu" → `check-sentence`. No <form>: it is also rendered
 * inside the word editor form. Ctrl/Cmd + Enter submits.
 */
export function AiSentenceChecker({
  targetWord,
  placeholder = 'vd. He have recieved the letter yesterday.',
  resultActions,
  compact,
}: AiSentenceCheckerProps) {
  const id = useId()
  const [sentence, setSentence] = useState('')
  const [freeTargetWord, setFreeTargetWord] = useState('')
  const [request, setRequest] = useState<CheckSentenceRequest | null>(null)
  const { data, error, isFetching, refetch } = useCheckSentence(request)

  const practice = targetWord !== undefined
  const word = practice ? targetWord : freeTargetWord
  const canSubmit = sentence.trim().length > 0 && (!practice || targetWord.trim().length > 0)

  const submit = () => {
    if (!canSubmit || isFetching) return
    setRequest(normalizeCheckSentenceRequest({ sentence, targetWord: word }))
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <label className="text-sm font-medium" htmlFor={`${id}-sentence`}>
          {practice ? `Đặt một câu với “${targetWord || '...'}”` : 'Câu tiếng Anh'}
        </label>
        <AppTextarea
          id={`${id}-sentence`}
          value={sentence}
          rows={compact ? 2 : 3}
          maxLength={AI_LIMITS.sentence}
          placeholder={placeholder}
          onChange={(event) => setSentence(event.target.value)}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
        />
      </div>
      {!practice && (
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor={`${id}-target`}>
            Từ cần luyện <span className="font-normal text-muted-foreground">(không bắt buộc)</span>
          </label>
          <AppInput
            id={`${id}-target`}
            value={freeTargetWord}
            maxLength={AI_LIMITS.targetWord}
            placeholder="vd. receive"
            autoComplete="off"
            onChange={(event) => setFreeTargetWord(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                submit()
              }
            }}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <AppButton
          leftIcon={<SpellCheck />}
          size={compact ? 'sm' : 'md'}
          disabled={!canSubmit}
          loading={isFetching}
          onClick={submit}
        >
          Chấm câu
        </AppButton>
        <span className="text-xs text-muted-foreground">Ctrl + Enter</span>
      </div>

      {request && isFetching && !data && (
        <AiPending text="AI đang chấm câu..." onCancel={() => setRequest(null)} />
      )}
      {request && error && (
        <AiErrorAlert error={error} onRetry={() => void refetch()} retrying={isFetching} />
      )}
      {request && data && (
        <SentenceCheckResult
          sentence={request.sentence}
          result={data}
          targetWord={request.targetWord}
          compact={compact}
          actions={resultActions?.(data, request)}
        />
      )}
    </div>
  )
}

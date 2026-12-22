import { useMutation } from '@tanstack/react-query'
import { Send, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AppButton, AppTextarea } from '@/components/common'
import { cn } from '@/lib/utils'
import { aiApi } from '../api/ai.api'
import { ASK_AI_LIMITS } from '../constants'
import { compactRequest } from '../hooks/use-ai'
import type { AiAnswer, AskAiField, AskAiRequest } from '../types'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'

const QUICK_QUESTIONS: Partial<Record<AskAiField, string[]>> = {
  Text: ['Từ này có những nghĩa nào?', 'Từ này dùng trong ngữ cảnh nào?'],
  PartOfSpeech: ['Từ loại này đúng chưa?', 'Từ này còn là từ loại nào khác?'],
  VietnameseMeaning: ['Nghĩa này đúng chưa?', 'Có cách dịch nào sát hơn không?'],
  EnglishDefinition: ['Định nghĩa này đúng chưa?', 'Viết định nghĩa ngắn gọn hơn'],
  ExampleEnglish: ['Câu này có tự nhiên không?', 'Cho tôi một câu ví dụ khác'],
  ExampleVietnamese: ['Bản dịch này đúng chưa?', 'Dịch tự nhiên hơn giúp tôi'],
  FormText: ['Dạng từ này đúng chưa?'],
  Ipa: ['Phiên âm này đúng chưa?', 'Phiên âm chuẩn là gì?'],
  SenseNote: ['Gợi ý ghi chú cách dùng cho nghĩa này'],
  WordNote: ['Gợi ý ghi chú cho từ này'],
  General: ['Phân biệt “make” và “do”', 'Khi nào dùng thì hiện tại hoàn thành?'],
}

interface ChatTurn {
  question: string
  answer: AiAnswer
}

export interface AiAskChatProps {
  field: AskAiField
  /** Read when sending: current value of the input, word and context. */
  getContext: () => Pick<AskAiRequest, 'value' | 'word' | 'context'>
  /** Puts `suggestedValue` into the input; omitted: no "Áp dụng" (e.g. General). */
  onApply?: (value: string) => void
  /** Whether a suggested value can go into the input (e.g. a valid part of speech). */
  canApply?: (value: string) => boolean
  /** Current value of the input (to show "Đã áp dụng"). */
  currentValue?: string
  className?: string
}

/**
 * Small chat with the AI about one input (AI.md §2.12). Answers are plain
 * text; nothing is replaced without "Áp dụng". Leaving cancels the pending call.
 */
export function AiAskChat({
  field,
  getContext,
  onApply,
  canApply = () => true,
  currentValue,
  className,
}: AiAskChatProps) {
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const controller = useRef<AbortController | null>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const ask = useMutation({
    mutationFn: ({ body, signal }: { body: AskAiRequest; signal: AbortSignal }) =>
      aiApi.ask(body, signal),
    meta: { silent: true },
  })

  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [turns.length, ask.isPending])

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || ask.isPending) return
    const { value, word, context } = getContext()
    const body = compactRequest<AskAiRequest>({
      question: trimmed.slice(0, ASK_AI_LIMITS.question),
      field,
      value: value?.slice(0, ASK_AI_LIMITS.value),
      word: word && word.length <= 100 ? word : undefined,
      context: context
        ? compactRequest({
            partOfSpeech: context.partOfSpeech?.slice(0, ASK_AI_LIMITS.partOfSpeech),
            vietnameseMeaning: context.vietnameseMeaning?.slice(0, ASK_AI_LIMITS.meaning),
            englishDefinition: context.englishDefinition?.slice(0, ASK_AI_LIMITS.definition),
            exampleEnglish: context.exampleEnglish?.slice(0, ASK_AI_LIMITS.example),
          })
        : undefined,
    })
    if (body.context && Object.keys(body.context).length === 0) delete body.context
    controller.current?.abort()
    controller.current = new AbortController()
    ask.mutate(
      { body, signal: controller.current.signal },
      {
        onSuccess: (answer) => {
          setTurns((previous) => [...previous, { question: trimmed, answer }])
          setQuestion('')
        },
      },
    )
  }

  const pendingQuestion = ask.isPending ? ask.variables.body.question : null
  const quick = QUICK_QUESTIONS[field] ?? []

  return (
    <div className={cn('grid gap-3', className)}>
      {(turns.length > 0 || pendingQuestion) && (
        <div className="grid max-h-80 gap-3 overflow-y-auto pr-1">
          {turns.map((turn, index) => {
            const suggestion = turn.answer.suggestedValue
            const applicable = suggestion !== null && onApply !== undefined && canApply(suggestion)
            return (
              <div key={index} className="grid gap-1.5">
                <p className="justify-self-end rounded-lg bg-primary/10 px-3 py-1.5 text-sm">
                  {turn.question}
                </p>
                <p
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm whitespace-pre-wrap',
                    turn.answer.isOffTopic ? 'bg-muted text-muted-foreground italic' : 'border',
                  )}
                >
                  {turn.answer.answer}
                </p>
                {applicable && (
                  <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-sm">
                    <span className="text-muted-foreground">Đề xuất:</span>
                    <span className="font-medium">{suggestion}</span>
                    {currentValue?.trim() === suggestion.trim() ? (
                      <span className="ml-auto text-xs text-success">Đã áp dụng</span>
                    ) : (
                      <AppButton
                        size="xs"
                        variant="outline"
                        className="ml-auto"
                        leftIcon={<Wand2 />}
                        onClick={() => onApply(suggestion)}
                      >
                        Áp dụng
                      </AppButton>
                    )}
                  </div>
                )}
              </div>
            )
          })}
          {pendingQuestion && (
            <div className="grid gap-1.5">
              <p className="justify-self-end rounded-lg bg-primary/10 px-3 py-1.5 text-sm">
                {pendingQuestion}
              </p>
              <AiPending text="AI đang trả lời..." onCancel={() => controller.current?.abort()} />
            </div>
          )}
          <div ref={bottom} />
        </div>
      )}

      {ask.isError && ask.error.kind !== 'cancelled' && (
        <AiErrorAlert error={ask.error} onRetry={() => send(ask.variables.body.question)} />
      )}

      {turns.length === 0 && !pendingQuestion && quick.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {quick.map((item) => (
            <AppButton key={item} size="xs" variant="outline" onClick={() => send(item)}>
              {item}
            </AppButton>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        <AppTextarea
          value={question}
          rows={2}
          maxLength={ASK_AI_LIMITS.question}
          placeholder="Nhập câu hỏi... (Enter để gửi, Shift + Enter xuống dòng)"
          className="min-h-14 text-sm"
          aria-label="Câu hỏi cho AI"
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              send(question)
            }
          }}
        />
        <AppButton
          size="icon"
          aria-label="Gửi câu hỏi"
          disabled={!question.trim()}
          loading={ask.isPending}
          onClick={() => send(question)}
        >
          <Send />
        </AppButton>
      </div>
    </div>
  )
}

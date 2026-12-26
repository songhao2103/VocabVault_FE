import { ArrowLeftRight, BookCheck, BookPlus, Search } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppBadge, AppButton, AppInput, AppTextarea } from '@/components/common'
import { AI_LIMITS, NEW_WORD_PATH, wordPath } from '../constants'
import { normalizeTranslateRequest, useTranslateWord } from '../hooks/use-ai'
import { useWords } from '../hooks/use-vocabulary'
import type { AiLanguage, AiSense, TranslateWordRequest, WordTranslation } from '../types'
import { isEnToVi } from '../utils/ai-mappers'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'
import { ClickableSentence } from './ai-context-lookup'
import { AiPronunciations, AiSenseView } from './ai-sense-view'

/** Router state read by the create page to prefill the editor (AI.md §3.4). */
export interface WordPrefillState {
  aiTranslation: WordTranslation
}

const DIRECTIONS = {
  'en-vi': { source: 'en', target: 'vi', label: 'Anh → Việt', placeholder: 'vd. run, look up' },
  'vi-en': { source: 'vi', target: 'en', label: 'Việt → Anh', placeholder: 'vd. chạy' },
} as const satisfies Record<
  string,
  { source: AiLanguage; target: AiLanguage; label: string; placeholder: string }
>
type Direction = keyof typeof DIRECTIONS

/**
 * Dictionary (AI.md §3.1–3.3): English → Vietnamese with an optional context
 * sentence, or Vietnamese → English. Called on "Tra" / Enter only.
 */
export interface AiWordLookupProps {
  /** Text already in the input (e.g. the word being edited). */
  initialText?: string
  /**
   * Inside the word editor: a control per English → Vietnamese sense (e.g.
   * "Thêm vào từ này") instead of the "Lưu vào sổ từ" button.
   */
  renderSenseAction?: (sense: AiSense, translation: WordTranslation) => ReactNode
}

export function AiWordLookup({ initialText = '', renderSenseAction }: AiWordLookupProps = {}) {
  const id = useId()
  const [direction, setDirection] = useState<Direction>('en-vi')
  const [text, setText] = useState(initialText)
  const [context, setContext] = useState('')
  const [request, setRequest] = useState<TranslateWordRequest | null>(null)
  const { data, error, isFetching, refetch } = useTranslateWord(request)
  const config = DIRECTIONS[direction]

  const lookup = (word: string, nextDirection: Direction = direction, nextContext = context) => {
    if (!word.trim()) return
    const { source, target } = DIRECTIONS[nextDirection]
    setRequest(
      normalizeTranslateRequest({
        text: word,
        sourceLanguage: source,
        targetLanguage: target,
        // A context sentence only makes sense for an English word.
        context: nextDirection === 'en-vi' ? nextContext : undefined,
      }),
    )
  }

  /** Vietnamese → English result: look the English word up the other way. */
  const lookupEnglish = (word: string) => {
    setDirection('en-vi')
    setText(word)
    setContext('')
    lookup(word, 'en-vi', '')
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-48 flex-1 gap-2">
            <label className="text-sm font-medium" htmlFor={`${id}-text`}>
              {direction === 'en-vi' ? 'Từ / cụm từ tiếng Anh' : 'Từ tiếng Việt'}
            </label>
            <AppInput
              id={`${id}-text`}
              value={text}
              maxLength={AI_LIMITS.word}
              placeholder={config.placeholder}
              autoComplete="off"
              startAdornment={<Search />}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  lookup(text)
                }
              }}
            />
          </div>
          <AppButton
            variant="outline"
            leftIcon={<ArrowLeftRight />}
            onClick={() => setDirection(direction === 'en-vi' ? 'vi-en' : 'en-vi')}
          >
            {config.label}
          </AppButton>
          <AppButton
            leftIcon={<Search />}
            disabled={!text.trim()}
            loading={isFetching}
            onClick={() => lookup(text)}
          >
            Tra
          </AppButton>
        </div>
        {direction === 'en-vi' && (
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor={`${id}-context`}>
              Câu chứa từ{' '}
              <span className="font-normal text-muted-foreground">
                (không bắt buộc, giúp AI chọn đúng nghĩa)
              </span>
            </label>
            <AppTextarea
              id={`${id}-context`}
              value={context}
              rows={2}
              maxLength={AI_LIMITS.context}
              placeholder="vd. She runs a small bakery."
              onChange={(event) => setContext(event.target.value)}
            />
          </div>
        )}
      </div>

      {request && isFetching && !data && (
        <AiPending text="AI đang tra từ..." onCancel={() => setRequest(null)} />
      )}
      {request && error && (
        <AiErrorAlert error={error} onRetry={() => void refetch()} retrying={isFetching} />
      )}
      {request && data && (
        <TranslationResult
          translation={data}
          onLookupEnglish={lookupEnglish}
          renderSenseAction={renderSenseAction}
        />
      )}
    </div>
  )
}

function TranslationResult({
  translation,
  onLookupEnglish,
  renderSenseAction,
}: {
  translation: WordTranslation
  onLookupEnglish: (word: string) => void
  renderSenseAction?: AiWordLookupProps['renderSenseAction']
}) {
  const enToVi = isEnToVi(translation)
  // English sentences get clickable words (look-up in context).
  const renderSentence = (sentence: string) =>
    enToVi ? <ClickableSentence sentence={sentence} /> : sentence

  return (
    <div className="grid gap-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <span className="text-2xl font-semibold">{translation.text}</span>
          <AiPronunciations items={translation.pronunciations} />
        </div>
        {enToVi && !renderSenseAction && <SaveToWordBook translation={translation} />}
      </div>

      {translation.senses.length === 0 && (
        <p className="text-sm text-muted-foreground">AI không tìm thấy nghĩa nào.</p>
      )}
      <div className="grid gap-3">
        {translation.senses.map((sense, index) => (
          <AiSenseView
            key={index}
            sense={sense}
            highlighted={index === 0}
            renderSentence={renderSentence}
            englishSide={translation.sourceLanguage === 'en' ? 'source' : 'translation'}
            meaningAction={
              enToVi ? (
                renderSenseAction?.(sense, translation)
              ) : (
                <AppButton
                  size="xs"
                  variant="ghost"
                  leftIcon={<Search />}
                  onClick={() => onLookupEnglish(sense.meaning)}
                >
                  Tra “{sense.meaning}” (Anh → Việt)
                </AppButton>
              )
            }
          />
        ))}
      </div>
      {!enToVi && translation.senses.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Muốn lưu vào sổ? Tra từ tiếng Anh tương ứng theo chiều Anh → Việt rồi bấm “Lưu vào sổ từ”.
        </p>
      )}
      {translation.note && (
        <p className="rounded-md bg-muted/50 p-3 text-sm">
          <span className="font-medium">Ghi chú: </span>
          {translation.note}
        </p>
      )}
      {enToVi && (
        <p className="text-xs text-muted-foreground">
          Mẹo: bấm vào một từ trong câu ví dụ để xem nghĩa của nó trong câu đó.
        </p>
      )}
    </div>
  )
}

/** "Lưu vào sổ từ", or a link when the word is already in the book. */
function SaveToWordBook({ translation }: { translation: WordTranslation }) {
  const navigate = useNavigate()
  const { data, isPending } = useWords({ page: 1, pageSize: 10, search: translation.text })
  const existing = data?.items.find(
    (word) => word.text.trim().toLowerCase() === translation.text.trim().toLowerCase(),
  )

  if (existing) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <AppBadge variant="success" icon={<BookCheck className="size-3" />}>
          Đã có trong sổ
        </AppBadge>
        <AppButton asChild size="sm" variant="outline">
          <Link to={wordPath(existing.id)}>Mở từ</Link>
        </AppButton>
      </div>
    )
  }
  return (
    <AppButton
      size="sm"
      leftIcon={<BookPlus />}
      disabled={isPending}
      onClick={() =>
        void navigate(NEW_WORD_PATH, {
          state: { aiTranslation: translation } satisfies WordPrefillState,
        })
      }
    >
      Lưu vào sổ từ
    </AppButton>
  )
}

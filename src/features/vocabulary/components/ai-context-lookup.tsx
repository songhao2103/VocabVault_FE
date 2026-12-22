import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppButton, AppPopover } from '@/components/common'
import { cn } from '@/lib/utils'
import { useTranslateWord } from '../hooks/use-ai'
import { tokenizeSentence } from '../utils/highlight-issues'
import { AiErrorAlert } from './ai-error-alert'
import { AiPending } from './ai-pending'
import { AiPronunciations, AiSenseView } from './ai-sense-view'

/** Meaning of `word` as used in `sentence` (AI puts the matching sense first). */
export function ContextLookup({ word, sentence }: { word: string; sentence: string }) {
  const { data, error, isFetching, refetch } = useTranslateWord({ text: word, context: sentence })
  const [showMore, setShowMore] = useState(false)

  if (isFetching && !data) return <AiPending text="AI đang tra từ..." />
  if (error) return <AiErrorAlert error={error} onRetry={() => void refetch()} />
  if (!data) return null

  const [first, ...others] = data.senses
  return (
    <div className="grid gap-3">
      <div className="grid gap-1">
        <span className="text-lg font-semibold">{data.text}</span>
        <AiPronunciations items={data.pronunciations} />
      </div>
      {first ? (
        <AiSenseView sense={first} highlighted />
      ) : (
        <p className="text-sm text-muted-foreground">AI không tìm thấy nghĩa phù hợp.</p>
      )}
      {others.length > 0 && (
        <>
          <AppButton
            size="xs"
            variant="ghost"
            className="justify-self-start"
            rightIcon={showMore ? <ChevronUp /> : <ChevronDown />}
            onClick={() => setShowMore((value) => !value)}
          >
            {showMore ? 'Thu gọn' : `Xem thêm ${others.length} nghĩa`}
          </AppButton>
          {showMore && others.map((sense, index) => <AiSenseView key={index} sense={sense} />)}
        </>
      )}
      {data.note && <p className="text-xs text-muted-foreground">{data.note}</p>}
    </div>
  )
}

/**
 * English sentence whose words can be clicked to look them up in context
 * (AI.md §3.2). The request is only sent when a word is opened.
 */
export function ClickableSentence({
  sentence,
  className,
}: {
  sentence: string
  className?: string
}) {
  const tokens = useMemo(() => tokenizeSentence(sentence), [sentence])
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <span className={className}>
      {tokens.map((token, index) =>
        token.isWord ? (
          <AppPopover
            key={index}
            open={openIndex === index}
            onOpenChange={(open) => setOpenIndex(open ? index : null)}
            className="max-h-[70vh] w-80 overflow-y-auto"
            trigger={
              <button
                type="button"
                title="Bấm để tra nghĩa trong câu này"
                className={cn(
                  'cursor-help rounded-sm underline decoration-transparent decoration-dotted underline-offset-4 transition-colors hover:bg-primary/10 hover:decoration-primary',
                  openIndex === index && 'bg-primary/15',
                )}
              >
                {token.text}
              </button>
            }
          >
            <ContextLookup word={token.text} sentence={sentence} />
          </AppPopover>
        ) : (
          <span key={index}>{token.text}</span>
        ),
      )}
    </span>
  )
}

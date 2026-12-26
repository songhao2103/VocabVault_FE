import { BookOpenText } from 'lucide-react'
import { FormInput, FormSelect, FormTextarea } from '@/components/form'
import { LIMITS, POPULARITY_OPTIONS } from '../constants'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { AiAskButton, AskAiField } from './ai-ask-button'
import { AiFillButton } from './ai-fill-button'
import { useSpellingCheck } from '../hooks/use-spelling-check'
import { AUTO_POPULARITY } from '../schemas/word-editor.schema'
import type { WordDetail } from '../types'
import { getWordPronunciations } from '../utils/word-audio'
import { AiSpellingHint } from './ai-spelling-hint'
import { LearnedSwitch } from './learned-switch'
import { PronunciationButton } from './pronunciation-button'
import { SectionCard } from './section-card'

export interface WordInfoSectionProps {
  mode: 'create' | 'edit'
  /** Saved word (edit): can be listened to. */
  word?: WordDetail
}

export function WordInfoSection({ mode, word }: WordInfoSectionProps) {
  const { control } = useWordEditorForm()
  const spelling = useSpellingCheck(mode)
  // A saved rating can be changed but not cleared: the server ignores null.
  const popularityOptions = word?.popularity
    ? POPULARITY_OPTIONS
    : [
        { value: AUTO_POPULARITY, label: word ? 'Chưa đánh giá' : 'Để AI đánh giá' },
        ...POPULARITY_OPTIONS,
      ]
  return (
    <SectionCard
      icon={<BookOpenText />}
      title="Thông tin chung"
      id="word-info"
      actions={<AiFillButton mode={mode} />}
    >
      {word && (
        <div className="flex flex-wrap gap-2">
          {getWordPronunciations(word).map((item, index) => (
            <PronunciationButton
              key={index}
              source={item}
              variant="outline"
              size="sm"
              aria-label={`Nghe "${item.text}" giọng ${item.accent}`}
            >
              <span className="text-xs font-semibold text-muted-foreground">{item.accent}</span>
              {item.ipa && <span className="font-mono">{item.ipa}</span>}
            </PronunciationButton>
          ))}
        </div>
      )}
      <div className="grid gap-2">
        {/* Spelling is checked when the word input loses focus. */}
        <AskAiField ask={<AiAskButton field="Text" path="text" label="Từ / cụm từ" />}>
          <div onBlur={spelling.check}>
            <FormInput
              control={control}
              name="text"
              label="Từ / cụm từ"
              required
              maxLength={LIMITS.text}
              placeholder="vd. read, look up"
              autoComplete="off"
              className="[&_input]:h-11 [&_input]:text-lg [&_input]:font-semibold"
              description="Chỉ nhập dạng gốc. Các dạng biến đổi (went, gone...) thêm ở mục Dạng từ."
            />
          </div>
        </AskAiField>
        <AiSpellingHint checkedText={spelling.checkedText} onDone={spelling.reset} />
      </div>
      <AskAiField ask={<AiAskButton field="WordNote" path="note" label="Ghi chú của từ" />}>
        <FormTextarea
          control={control}
          name="note"
          label="Ghi chú"
          rows={2}
          maxLength={LIMITS.note}
          placeholder="vd. Động từ bất quy tắc"
        />
      </AskAiField>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <FormSelect
          control={control}
          name="popularity"
          label="Độ phổ biến"
          options={popularityOptions}
          description={
            word
              ? 'Khi đổi sang từ khác mà không chọn lại, AI sẽ đánh giá lại.'
              : 'Để AI đánh giá thì lưu có thể chậm thêm vài giây.'
          }
        />
        {word && <LearnedSwitch word={word} label="Đã thuộc" description="Lưu ngay khi bật/tắt." />}
      </div>
    </SectionCard>
  )
}

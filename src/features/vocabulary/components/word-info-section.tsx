import { BookOpenText } from 'lucide-react'
import { FormInput, FormTextarea } from '@/components/form'
import { LIMITS } from '../constants'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { AiAskButton, AskAiField } from './ai-ask-button'
import { AiFillButton } from './ai-fill-button'
import { useSpellingCheck } from '../hooks/use-spelling-check'
import { AiSpellingHint } from './ai-spelling-hint'
import { SectionCard } from './section-card'

export function WordInfoSection({ mode }: { mode: 'create' | 'edit' }) {
  const { control } = useWordEditorForm()
  const spelling = useSpellingCheck(mode)
  return (
    <SectionCard
      icon={<BookOpenText />}
      title="Thông tin chung"
      id="word-info"
      actions={<AiFillButton mode={mode} />}
    >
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
    </SectionCard>
  )
}

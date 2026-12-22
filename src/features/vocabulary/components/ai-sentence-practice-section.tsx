import { BookmarkPlus, GraduationCap } from 'lucide-react'
import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppSelect, appToast } from '@/components/common'
import { AI_LIMITS, PART_OF_SPEECH_CONFIG } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { emptyExample } from '../schemas/word-editor.schema'
import type { SentenceCheck } from '../types'
import { isPartOfSpeech } from '../utils/ai-mappers'
import { AiSentenceChecker } from './ai-sentence-checker'
import { SectionCard } from './section-card'

/**
 * "Luyện đặt câu" (AI.md §3.6): write a sentence with the word, AI grades it;
 * a good sentence can be added as an example of one sense. It is added to the
 * form (saved with "Lưu" like any other change), so the editor never gets out
 * of sync with what was sent to the server.
 */
export function AiSentencePracticeSection() {
  const { control } = useWordEditorForm()
  const word = (useWatch({ control, name: 'text' }) ?? '').trim()
  const { allowed } = useAiAccess()

  if (!allowed) return null

  return (
    <SectionCard
      icon={<GraduationCap />}
      title="Luyện đặt câu với AI"
      description="Đặt một câu dùng từ này, AI chấm và chỉ lỗi."
      id="word-practice"
    >
      {word && word.length <= AI_LIMITS.targetWord ? (
        <AiSentenceChecker
          compact
          targetWord={word}
          placeholder={`vd. I ${word} ...`}
          resultActions={(result) => (
            <SaveAsExample key={result.correctedSentence} result={result} />
          )}
        />
      ) : (
        <p className="text-sm text-muted-foreground">Nhập từ ở mục Thông tin chung để luyện.</p>
      )}
    </SectionCard>
  )
}

function SaveAsExample({ result }: { result: SentenceCheck }) {
  const { control, getValues, setValue } = useWordEditorForm()
  const senses = useWatch({ control, name: 'senses' }) ?? []
  const [senseIndex, setSenseIndex] = useState('0')
  const [saved, setSaved] = useState(false)

  if (senses.length === 0) return null
  const options = senses.map((sense, index) => ({
    value: String(index),
    label: [
      `Nghĩa ${index + 1}`,
      isPartOfSpeech(sense.partOfSpeech) && PART_OF_SPEECH_CONFIG[sense.partOfSpeech].short,
      sense.vietnameseMeaning.trim(),
    ]
      .filter(Boolean)
      .join(' · '),
  }))
  const selected = Math.min(Number(senseIndex), senses.length - 1)

  const save = () => {
    const path = `senses.${selected}.examples` as const
    setValue(
      path,
      [
        ...getValues(path),
        {
          ...emptyExample(),
          englishText: result.correctedSentence,
          vietnameseText: result.translation,
        },
      ],
      { shouldDirty: true },
    )
    setSaved(true)
    appToast.success(`Đã thêm câu ví dụ vào nghĩa ${selected + 1}`, {
      description: 'Bấm “Lưu” để lưu vào sổ từ.',
    })
  }

  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      <AppSelect
        size="sm"
        className="min-w-0 flex-1"
        aria-label="Nghĩa nhận câu ví dụ"
        options={options}
        value={String(selected)}
        onValueChange={(value) => {
          setSenseIndex(value)
          setSaved(false)
        }}
      />
      <AppButton size="sm" leftIcon={<BookmarkPlus />} disabled={saved} onClick={save}>
        {saved ? 'Đã thêm' : 'Lưu câu này làm ví dụ'}
      </AppButton>
    </div>
  )
}

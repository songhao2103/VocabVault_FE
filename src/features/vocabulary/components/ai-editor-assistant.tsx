import { Check, Languages, MessageCircleQuestion, Plus, SpellCheck } from 'lucide-react'
import { useWatch } from 'react-hook-form'
import { AppButton, AppDrawer, AppTabs, appToast } from '@/components/common'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import type { AiSense, WordTranslation } from '../types'
import { mergeTranslation } from '../utils/ai-mappers'
import { AiAskChat } from './ai-ask-chat'
import { AiSentenceChecker } from './ai-sentence-checker'
import { AiWordLookup } from './ai-word-lookup'

export interface AiEditorAssistantProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * AI assistant panel of the add / edit screens: dictionary (en ↔ vi, in
 * context) and free sentence check. Senses found can be added to the word
 * being edited; like every change, they are saved with "Lưu".
 * Must be rendered inside the editor form (uses its context).
 */
export function AiEditorAssistant({ open, onOpenChange }: AiEditorAssistantProps) {
  const { getValues } = useWordEditorForm()
  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Trợ lý AI"
      description="Tra từ, xem nghĩa trong ngữ cảnh và kiểm tra câu ngay khi đang soạn từ."
    >
      {/* Mounted only while open: the lookup starts from the current word. */}
      {open && (
        <AppTabs
          items={[
            {
              value: 'lookup',
              label: 'Tra từ',
              icon: <Languages />,
              content: (
                <AiWordLookup
                  initialText={getValues('text').trim()}
                  renderSenseAction={(sense, translation) => (
                    <AddSenseButton sense={sense} translation={translation} />
                  )}
                />
              ),
            },
            {
              value: 'sentence',
              label: 'Kiểm tra câu',
              icon: <SpellCheck />,
              content: <AiSentenceChecker />,
            },
            {
              value: 'ask',
              label: 'Hỏi AI',
              icon: <MessageCircleQuestion />,
              content: (
                <AiAskChat
                  field="General"
                  getContext={() => ({ word: getValues('text').trim() || undefined })}
                />
              ),
            },
          ]}
        />
      )}
    </AppDrawer>
  )
}

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Appends one AI sense (with its examples) to the form. */
function AddSenseButton({ sense, translation }: { sense: AiSense; translation: WordTranslation }) {
  const { control, getValues, setValue } = useWordEditorForm()
  const senses = useWatch({ control, name: 'senses' }) ?? []
  const added = senses.some(
    (item) =>
      item.partOfSpeech === sense.partOfSpeech && sameText(item.vietnameseMeaning, sense.meaning),
  )

  if (added) {
    return (
      <span className="ml-auto inline-flex items-center gap-1 text-xs text-success">
        <Check className="size-3.5" />
        Đã có trong từ
      </span>
    )
  }

  const add = () => {
    const word = getValues('text').trim()
    const differentWord = word !== '' && !sameText(word, translation.text)
    const result = mergeTranslation(getValues(), {
      ...translation,
      senses: [sense],
      pronunciations: [],
      note: null,
    })
    if (result.addedSenses === 0) {
      appToast.info('Không thêm được nghĩa (đã có hoặc đã đủ số nghĩa tối đa)')
      return
    }
    setValue('senses', result.values.senses, { shouldDirty: true })
    appToast.success(`Đã thêm nghĩa “${sense.meaning}”`, {
      description: [
        differentWord && `Lưu ý: nghĩa này của “${translation.text}”, không phải “${word}”.`,
        result.unknownPartsOfSpeech > 0 && 'Từ loại chưa hợp lệ, hãy chọn lại.',
        'Bấm “Lưu” để lưu vào sổ từ.',
      ]
        .filter(Boolean)
        .join(' '),
    })
  }

  return (
    <AppButton size="xs" variant="outline" className="ml-auto" leftIcon={<Plus />} onClick={add}>
      Thêm vào từ này
    </AppButton>
  )
}

import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { AppButton, AppTooltip, appToast } from '@/components/common'
import { AI_LIMITS } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { useFetchTranslation } from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { describeAiError } from '../utils/ai-errors'
import { isEnToVi, mergeTranslation } from '../utils/ai-mappers'

/**
 * "Điền bằng AI" (AI.md §3.4): translates the word (en → vi) and merges the
 * result into the form; nothing is saved until the user presses "Lưu".
 */
export function AiFillButton({ mode }: { mode: 'create' | 'edit' }) {
  const { getValues, setValue, setError, setFocus } = useWordEditorForm()
  const fetchTranslation = useFetchTranslation()
  const [loading, setLoading] = useState(false)
  const { allowed } = useAiAccess()

  const fill = async () => {
    const text = getValues('text').trim()
    if (!text) {
      setError('text', { type: 'manual', message: 'Nhập từ trước khi điền bằng AI' })
      setFocus('text')
      return
    }
    if (text.length > AI_LIMITS.word) {
      setError('text', { type: 'manual', message: `AI chỉ tra từ tối đa ${AI_LIMITS.word} ký tự` })
      return
    }

    setLoading(true)
    try {
      const translation = await fetchTranslation({ text })
      if (!isEnToVi(translation)) return
      const result = mergeTranslation(getValues(), translation, { replaceText: mode === 'create' })
      const options = { shouldDirty: true, shouldValidate: false } as const
      if (result.textChanged) setValue('text', result.values.text, options)
      if (result.noteFilled) setValue('note', result.values.note, options)
      if (result.addedSenses > 0) setValue('senses', result.values.senses, options)
      if (result.addedPronunciations > 0) setValue('forms', result.values.forms, options)

      if (result.addedSenses === 0 && result.addedPronunciations === 0 && !result.noteFilled) {
        appToast.info('AI không có thêm thông tin mới cho từ này')
        return
      }
      const parts = [
        result.addedSenses > 0 && `${result.addedSenses} nghĩa`,
        result.addedPronunciations > 0 && `${result.addedPronunciations} phát âm`,
        result.noteFilled && 'ghi chú',
      ].filter(Boolean)
      appToast.success(`AI đã điền ${parts.join(', ')}`, {
        description: [
          result.textChanged && `Từ được sửa thành “${result.values.text}”.`,
          result.unknownPartsOfSpeech > 0 &&
            `${result.unknownPartsOfSpeech} nghĩa chưa có từ loại hợp lệ, hãy chọn lại.`,
          'Kiểm tra lại trước khi lưu.',
        ]
          .filter(Boolean)
          .join(' '),
      })
    } catch (error) {
      const view = describeAiError(error)
      appToast.error(view.title, { description: view.message })
    } finally {
      setLoading(false)
    }
  }

  if (!allowed) return null

  return (
    <AppTooltip content="AI gợi ý nghĩa, loại từ, phiên âm, ví dụ; bạn sửa lại rồi mới lưu">
      <AppButton
        size="sm"
        variant="outline"
        leftIcon={<Sparkles />}
        loading={loading}
        loadingText="AI đang điền..."
        onClick={() => void fill()}
      >
        Điền bằng AI
      </AppButton>
    </AppTooltip>
  )
}

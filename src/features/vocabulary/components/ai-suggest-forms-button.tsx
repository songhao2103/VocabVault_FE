import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { AppButton, AppTooltip, appToast } from '@/components/common'
import { AI_LIMITS } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'
import { useFetchWordFormSuggestions } from '../hooks/use-ai'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { describeAiError } from '../utils/ai-errors'
import { isPartOfSpeech, mergeSuggestedForms } from '../utils/ai-mappers'

/**
 * "Điền dạng từ bằng AI" (AI.md §2.11): adds the inflected forms the word
 * does not have yet, for the parts of speech of its senses.
 */
export function AiSuggestFormsButton() {
  const { allowed } = useAiAccess()
  const { getValues, setValue, setError, setFocus } = useWordEditorForm()
  const fetchSuggestions = useFetchWordFormSuggestions()
  const [loading, setLoading] = useState(false)

  if (!allowed) return null

  const fill = async () => {
    const text = getValues('text').trim()
    if (!text) {
      setError('text', { type: 'manual', message: 'Nhập từ trước khi điền dạng từ' })
      setFocus('text')
      return
    }
    if (text.length > AI_LIMITS.word) {
      setError('text', {
        type: 'manual',
        message: `AI chỉ hỗ trợ từ tối đa ${AI_LIMITS.word} ký tự`,
      })
      return
    }
    const partsOfSpeech = [
      ...new Set(
        getValues('senses')
          .map((sense) => sense.partOfSpeech)
          .filter(isPartOfSpeech),
      ),
    ]
    setLoading(true)
    try {
      const { forms } = await fetchSuggestions({ text, partsOfSpeech })
      const result = mergeSuggestedForms(getValues('forms'), forms)
      if (result.added === 0) {
        appToast.info(
          forms.length === 0 ? 'Từ này không có dạng biến đổi nào' : 'Các dạng từ đã có đủ',
        )
        return
      }
      setValue('forms', result.forms, { shouldDirty: true })
      appToast.success(`AI đã thêm ${result.added} dạng từ`, {
        description: 'Xoá bớt dạng không cần rồi bấm “Lưu”.',
      })
    } catch (error) {
      const view = describeAiError(error)
      appToast.error(view.title, { description: view.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppTooltip content="AI gợi ý các dạng (V2, V3, số nhiều, so sánh...) kèm phát âm">
      <AppButton
        size="sm"
        variant="outline"
        leftIcon={<Sparkles />}
        loading={loading}
        loadingText="AI đang điền..."
        onClick={() => void fill()}
      >
        Điền dạng từ bằng AI
      </AppButton>
    </AppTooltip>
  )
}

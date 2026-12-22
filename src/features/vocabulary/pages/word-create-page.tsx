import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { appToast } from '@/components/common'
import type { WordPrefillState } from '../components/ai-word-lookup'
import { WordEditor } from '../components/word-editor'
import { emptyWordEditorValues, type WordEditorValues } from '../schemas/word-editor.schema'
import { isEnToVi, mergeTranslation } from '../utils/ai-mappers'

/** Prefill from the AI dictionary ("Lưu vào sổ từ"), if the page was opened from it. */
function usePrefill(): WordEditorValues | undefined {
  const location = useLocation()
  const [result] = useState(() => {
    const translation = (location.state as Partial<WordPrefillState> | null)?.aiTranslation
    if (!translation || !isEnToVi(translation)) return undefined
    return mergeTranslation({ ...emptyWordEditorValues(), text: translation.text }, translation)
  })
  const unknownPartsOfSpeech = result?.unknownPartsOfSpeech ?? 0
  useEffect(() => {
    if (unknownPartsOfSpeech > 0) {
      appToast.warning('Một số nghĩa chưa có từ loại hợp lệ, vui lòng chọn lại trước khi lưu.')
    }
  }, [unknownPartsOfSpeech])
  return result?.values
}

export function WordCreatePage() {
  const prefill = usePrefill()
  return <WordEditor mode="create" initialValues={prefill} />
}

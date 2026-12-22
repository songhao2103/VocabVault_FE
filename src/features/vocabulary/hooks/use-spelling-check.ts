import { useState } from 'react'
import { AI_LIMITS } from '../constants'
import { useAiAccess } from './use-ai-access'
import { useWordEditorForm } from './use-word-editor-form'

/**
 * Spelling check of the word (AI.md §3.5). The parent calls `check()` when the
 * text input loses focus; the hint disappears as soon as the text changes.
 */
export function useSpellingCheck(mode: 'create' | 'edit') {
  const { getValues, formState } = useWordEditorForm()
  const [checkedText, setCheckedText] = useState<string | null>(null)
  const { allowed } = useAiAccess()

  const check = () => {
    if (!allowed) return
    const text = getValues('text').trim()
    if (!text || text.length > AI_LIMITS.word) return
    // Editing: only a changed word is worth a call.
    if (mode === 'edit' && text === formState.defaultValues?.text?.trim()) return
    setCheckedText(text)
  }

  return { checkedText, check, reset: () => setCheckedText(null) }
}

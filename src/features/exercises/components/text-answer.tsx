import { AppInput, AppTextarea } from '@/components/common'
import { ANSWER_MAX_LENGTH } from '../constants'

export interface TextAnswerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  disabled?: boolean
  /** A whole sentence instead of one word. */
  multiline?: boolean
}

/** Enter submits (Shift+Enter adds a line). No spelling help: it would give the answer. */
export function TextAnswer({ value, onChange, onSubmit, disabled, multiline }: TextAnswerProps) {
  const props = {
    value,
    disabled,
    autoFocus: true,
    maxLength: ANSWER_MAX_LENGTH,
    spellCheck: false,
    autoComplete: 'off',
    autoCorrect: 'off',
    autoCapitalize: 'none',
    lang: 'en',
    'aria-label': 'Câu trả lời',
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
      event.preventDefault()
      if (!event.repeat) onSubmit()
    },
  }
  return multiline ? (
    <AppTextarea
      {...props}
      rows={3}
      showCount
      placeholder="Nhập câu tiếng Anh..."
      onChange={(event) => onChange(event.target.value)}
    />
  ) : (
    <AppInput
      {...props}
      placeholder="Nhập câu trả lời..."
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

import { isSpeechSupported } from '../utils/speech'
import { PronunciationButton, type PronunciationButtonProps } from './pronunciation-button'

export interface SpeakButtonProps extends Pick<PronunciationButtonProps, 'size' | 'className'> {
  /** English text to read. */
  text: string | null | undefined
  /** What is read, e.g. "câu ví dụ". */
  label: string
}

/**
 * Reads an English sentence with the browser's voice (there is no recording of
 * sentences). Hidden when there is nothing to read or no speech synthesis.
 */
export function SpeakButton({ text, label, size = 'icon-xs', className }: SpeakButtonProps) {
  const value = text?.trim()
  if (!value || !isSpeechSupported()) return null
  return (
    <PronunciationButton
      // Another text: remounted, which stops the sound.
      key={value}
      source={{ text: value, accent: 'US', audioUrl: null }}
      size={size}
      className={className}
      title={`Nghe ${label} (máy đọc)`}
      aria-label={`Nghe ${label}`}
    />
  )
}

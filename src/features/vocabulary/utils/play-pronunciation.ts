import type { Accent } from '../types'
import { speak } from './speech'

export interface PronunciationSource {
  text: string
  accent: Accent
  /** null: read by the browser's speech synthesis instead. */
  audioUrl: string | null
}

let current: AbortController | null = null

/** Resolves when the file ends or is stopped, rejects when it cannot be played. */
function playFile(url: string, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const audio = new Audio(url)
    signal.addEventListener('abort', () => {
      audio.pause()
      resolve()
    })
    audio.onended = () => resolve()
    audio.onerror = () => reject(new Error('Audio file cannot be played'))
    audio.play().catch(reject)
  })
}

/** Stops whatever is being played. */
export function stopPronunciation() {
  current?.abort()
  current = null
}

/**
 * Plays the audio file, or reads the text aloud when there is none (or it is
 * broken). One sound at a time: starting a new one stops the previous one.
 * Resolves when the sound ends or is stopped.
 */
export async function playPronunciation({ text, accent, audioUrl }: PronunciationSource) {
  stopPronunciation()
  const controller = new AbortController()
  current = controller
  const { signal } = controller
  try {
    if (audioUrl) {
      try {
        await playFile(audioUrl, signal)
        return
      } catch {
        if (signal.aborted) return
      }
    }
    await speak(text, accent, signal)
  } finally {
    if (current === controller) current = null
  }
}

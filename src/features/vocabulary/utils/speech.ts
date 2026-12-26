import type { Accent } from '../types'

const SPEECH_LANG: Record<Accent, string> = { US: 'en-US', UK: 'en-GB' }
/** Chrome cuts its online voices after about 15 seconds: long texts are read in parts. */
const MAX_CHUNK = 160
/** A sentence end is a good place to cut from this length on. */
const MIN_CHUNK = 60
const VOICES_TIMEOUT = 1_000
const START_TIMEOUT = 5_000

/** The device has voices, but no English one. */
export class NoEnglishVoiceError extends Error {
  constructor() {
    super('No English voice is installed')
    this.name = 'NoEnglishVoiceError'
  }
}

export const isSpeechSupported = () =>
  'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

/** The first call usually returns nothing but makes the browser load its voices. */
export function preloadVoices() {
  if (isSpeechSupported()) window.speechSynthesis.getVoices()
}

/** The voices, waiting a little when the browser is still loading them. */
function loadVoices(signal: AbortSignal): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis
  const voices = synth.getVoices()
  if (voices.length > 0) return Promise.resolve(voices)
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer)
      synth.removeEventListener('voiceschanged', done)
      signal.removeEventListener('abort', done)
      resolve(synth.getVoices())
    }
    const timer = setTimeout(done, VOICES_TIMEOUT)
    synth.addEventListener('voiceschanged', done)
    signal.addEventListener('abort', done)
  })
}

// Android may return "en_US".
const langOf = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase()

/** Best first. macOS also lists novelty voices (Albert, Bells...), hence the known names. */
const VOICE_PREFERENCES = [
  /natural|premium|enhanced|google/i,
  /\b(samantha|alex|ava|allison|daniel|kate|serena|aria|jenny|zira|david|mark|hazel|susan|george)\b/i,
]

/** An English voice, with the accent when there is one. Never another language. */
export function pickVoice(
  voices: SpeechSynthesisVoice[],
  accent: Accent,
): SpeechSynthesisVoice | null {
  const english = voices.filter((voice) => /^en(-|$)/.test(langOf(voice)))
  const exact = english.filter((voice) => langOf(voice).startsWith(SPEECH_LANG[accent].toLowerCase()))
  const candidates = exact.length > 0 ? exact : english
  for (const pattern of VOICE_PREFERENCES) {
    const match = candidates.find((voice) => pattern.test(voice.name))
    if (match) return match
  }
  return candidates.find((voice) => voice.default) ?? candidates[0] ?? null
}

/** Cuts a long text between words, at the end of a sentence when possible. */
export function splitText(text: string): string[] {
  const chunks: string[] = []
  let current = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (current && current.length + 1 + word.length > MAX_CHUNK) {
      chunks.push(current)
      current = ''
    }
    current = current ? `${current} ${word}` : word
    if (current.length >= MIN_CHUNK && /[.!?]["'”’)\]]*$/.test(word)) {
      chunks.push(current)
      current = ''
    }
  }
  if (current) chunks.push(current)
  return chunks
}

function speakChunk(
  text: string,
  accent: Accent,
  voice: SpeechSynthesisVoice | null,
  signal: AbortSignal,
) {
  return new Promise<void>((resolve, reject) => {
    const synth = window.speechSynthesis
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = voice?.lang.replace('_', '-') ?? SPEECH_LANG[accent]
    if (voice) utterance.voice = voice

    const settle = (finish: () => void) => {
      clearTimeout(timer)
      signal.removeEventListener('abort', stop)
      // Cancelling also fires `onerror`.
      utterance.onstart = utterance.onend = utterance.onerror = null
      finish()
    }
    const stop = () => {
      settle(resolve)
      synth.cancel()
    }
    const fail = () => settle(() => reject(new Error('Speech synthesis failed')))
    // Some browsers drop an utterance without firing any event.
    const timer = setTimeout(() => {
      fail()
      synth.cancel()
    }, START_TIMEOUT)

    utterance.onstart = () => clearTimeout(timer)
    utterance.onend = () => settle(resolve)
    utterance.onerror = fail
    signal.addEventListener('abort', stop)
    synth.speak(utterance)
  })
}

/** Reads an English text aloud. Resolves when it ends or is stopped. */
export async function speak(text: string, accent: Accent, signal: AbortSignal) {
  if (!isSpeechSupported()) throw new Error('Speech synthesis is not supported')
  const voices = await loadVoices(signal)
  let voice = pickVoice(voices, accent)
  // Some browsers never list their voices: the language alone is given then.
  if (voices.length > 0 && !voice) throw new NoEnglishVoiceError()

  for (const chunk of splitText(text)) {
    if (signal.aborted) return
    try {
      await speakChunk(chunk, accent, voice, signal)
    } catch (error) {
      // Online voices fail without network: go on with one of the device.
      const local =
        voice && !voice.localService
          ? pickVoice(
              voices.filter((item) => item.localService),
              accent,
            )
          : null
      if (!local) throw error
      voice = local
      await speakChunk(chunk, accent, voice, signal)
    }
  }
}

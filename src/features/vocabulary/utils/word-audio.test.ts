import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WordDetail } from '../types'
import { playPronunciation, stopPronunciation } from './play-pronunciation'
import { findSavedPronunciation, getMainPronunciation, hasMissingAudio } from './word-audio'

const pronunciation = (id: string, accent: 'US' | 'UK', audioUrl: string | null) => ({
  id,
  wordFormId: 'f1',
  accent,
  ipa: '/ɡəʊ/',
  audioUrl,
  audioSource: null,
  audioAttribution: null,
})

const word: WordDetail = {
  id: 'w1',
  text: 'go',
  slug: 'go',
  note: null,
  popularity: null,
  isLearned: false,
  createdAt: '2026-12-17T00:00:00Z',
  updatedAt: null,
  senses: [],
  forms: [
    {
      id: 'f1',
      wordId: 'w1',
      formType: 'Base',
      formText: 'go',
      note: null,
      pronunciations: [
        pronunciation('p1', 'US', null),
        pronunciation('p2', 'UK', 'https://cdn/go.mp3'),
      ],
    },
  ],
  topics: [],
  relations: [],
}

describe('word audio', () => {
  it('prefers a recording, and falls back to the word text', () => {
    expect(getMainPronunciation(word)).toMatchObject({
      accent: 'UK',
      audioUrl: 'https://cdn/go.mp3',
    })
    expect(getMainPronunciation({ ...word, forms: [] })).toMatchObject({
      text: 'go',
      audioUrl: null,
    })
    expect(hasMissingAudio(word)).toBe(true)
  })

  it('ignores the saved audio once the spelling or accent is edited', () => {
    const row = { serverId: 'p2', accent: 'UK' }
    expect(findSavedPronunciation(word, row, 'go')?.id).toBe('p2')
    expect(findSavedPronunciation(word, row, 'went')).toBeUndefined()
    expect(findSavedPronunciation(word, { ...row, accent: 'US' }, 'go')).toBeUndefined()
  })
})

describe('playPronunciation', () => {
  const play = vi.fn<() => Promise<void>>()
  const pause = vi.fn()
  const speak = vi.fn((utterance: { onend?: () => void }) => utterance.onend?.())

  beforeEach(() => {
    vi.stubGlobal(
      'Audio',
      class {
        play = play
        pause = pause
      },
    )
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        lang = ''
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    )
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [
        { name: 'Test US', lang: 'en-US', localService: true },
        { name: 'Test UK', lang: 'en-GB', localService: true },
      ],
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('reads the text with the right accent when there is no file', async () => {
    await playPronunciation({ text: 'go', accent: 'UK', audioUrl: null })
    expect(play).not.toHaveBeenCalled()
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: 'go', lang: 'en-GB' }))
  })

  it('reads the text when the file is broken', async () => {
    play.mockRejectedValueOnce(new Error('404'))
    await playPronunciation({ text: 'go', accent: 'US', audioUrl: 'https://cdn/x.mp3' })
    expect(speak).toHaveBeenCalledOnce()
  })

  it('stops the file without reading the text', async () => {
    play.mockResolvedValueOnce()
    const done = playPronunciation({ text: 'go', accent: 'US', audioUrl: 'https://cdn/x.mp3' })
    stopPronunciation()
    await done
    expect(pause).toHaveBeenCalledOnce()
    expect(speak).not.toHaveBeenCalled()
  })
})

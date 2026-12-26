import { Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AppButton, appToast, type AppButtonProps } from '@/components/common'
import {
  playPronunciation,
  stopPronunciation,
  type PronunciationSource,
} from '../utils/play-pronunciation'
import { NoEnglishVoiceError, preloadVoices } from '../utils/speech'

export interface PronunciationButtonProps extends Pick<
  AppButtonProps,
  'variant' | 'size' | 'className' | 'disabled' | 'title'
> {
  /** What to play, or how to load it (word list). */
  source: PronunciationSource | (() => Promise<PronunciationSource | undefined>)
  'aria-label': string
  children?: ReactNode
}

/** Plays a pronunciation; pressing it again stops the sound. */
export function PronunciationButton({
  source,
  variant = 'ghost',
  size = 'icon-sm',
  children,
  ...props
}: PronunciationButtonProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle')
  const mounted = useRef(true)
  const playing = useRef(false)

  useEffect(() => {
    mounted.current = true
    preloadVoices()
    return () => {
      mounted.current = false
      if (playing.current) stopPronunciation()
    }
  }, [])

  const play = async () => {
    try {
      let target: PronunciationSource | undefined
      if (typeof source === 'function') {
        setStatus('loading')
        try {
          target = await source()
        } catch (error) {
          appToast.error(error)
          return
        }
      } else target = source
      if (!target || !mounted.current) return
      setStatus('playing')
      playing.current = true
      await playPronunciation(target)
    } catch (error) {
      appToast.error(
        error instanceof NoEnglishVoiceError
          ? 'Thiết bị chưa có giọng đọc tiếng Anh.'
          : 'Không phát được âm thanh trên trình duyệt này.',
      )
    } finally {
      playing.current = false
      setStatus('idle')
    }
  }

  return (
    <AppButton
      {...props}
      variant={variant}
      size={size}
      loading={status === 'loading'}
      onClick={() => (status === 'playing' ? stopPronunciation() : void play())}
    >
      {status !== 'loading' &&
        (status === 'playing' ? <Square className="fill-current text-primary" /> : <Volume2 />)}
      {children}
    </AppButton>
  )
}

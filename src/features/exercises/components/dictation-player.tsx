import { Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AppAlert, AppButton } from '@/components/common'

/**
 * Plays the recording only: unlike the word book there is no speech synthesis
 * fallback, as the word to read is the (unknown) answer.
 */
export function DictationPlayer({ audioUrl, accent }: { audioUrl: string; accent: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(
    () => () => {
      audioRef.current?.pause()
      audioRef.current = null
    },
    [],
  )

  const stop = () => {
    audioRef.current?.pause()
    audioRef.current = null
    setPlaying(false)
  }

  const play = () => {
    // A new element each time: a failed one would not load again.
    const audio = new Audio(audioUrl)
    audioRef.current = audio
    const isCurrent = () => audioRef.current === audio
    const fail = () => {
      if (!isCurrent()) return
      setPlaying(false)
      setFailed(true)
    }
    audio.onended = () => isCurrent() && setPlaying(false)
    audio.onerror = fail
    setFailed(false)
    setPlaying(true)
    audio.play().catch(fail)
  }

  return (
    <div className="grid justify-items-center gap-3">
      <AppButton
        size="lg"
        variant="outline"
        leftIcon={playing ? <Square className="fill-current" /> : <Volume2 />}
        onClick={playing ? stop : play}
      >
        {playing ? 'Dừng' : `Nghe (${accent})`}
      </AppButton>
      {failed && (
        <AppAlert variant="warning" title="Không phát được âm thanh">
          Bấm nghe để thử lại. Nếu vẫn không được, hãy dùng “Báo câu lỗi” để bỏ câu này khỏi điểm.
        </AppAlert>
      )}
    </div>
  )
}

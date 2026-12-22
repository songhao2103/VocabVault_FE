import { AppBadge, AppTooltip } from '@/components/common'
import { PART_OF_SPEECH_CONFIG } from '../constants'
import type { PartOfSpeech } from '../types'

export function PartOfSpeechBadge({ value }: { value: PartOfSpeech }) {
  return (
    <AppTooltip content={PART_OF_SPEECH_CONFIG[value].label}>
      <span>
        <AppBadge variant="secondary">{PART_OF_SPEECH_CONFIG[value].short}</AppBadge>
      </span>
    </AppTooltip>
  )
}

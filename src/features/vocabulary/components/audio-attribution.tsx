import { Info } from 'lucide-react'
import { AppButton, AppPopover } from '@/components/common'
import type { AudioAttribution as Attribution } from '../types'

const LINK_CLASS = 'text-primary underline underline-offset-4'

/** Credits required by the Creative Commons licence of the audio files. */
export function AudioAttribution({ value }: { value: Attribution }) {
  return (
    <AppPopover
      align="end"
      className="w-72"
      trigger={
        <AppButton variant="ghost" size="icon-sm" aria-label="Nguồn audio" title="Nguồn audio">
          <Info />
        </AppButton>
      }
    >
      <div className="grid gap-1 text-sm">
        <span className="font-medium">Nguồn audio</span>
        <span>Tác giả: {value.author ?? 'Không rõ'}</span>
        <span>
          Giấy phép:{' '}
          {value.licenseUrl ? (
            <a href={value.licenseUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              {value.license}
            </a>
          ) : (
            value.license
          )}
        </span>
        <a href={value.sourceUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
          Xem trang gốc
        </a>
      </div>
    </AppPopover>
  )
}

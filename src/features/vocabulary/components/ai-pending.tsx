import { X } from 'lucide-react'
import { AppButton, AppLoading } from '@/components/common'

/** Loading line of an AI call (1–10 s), with an optional cancel. */
export function AiPending({ text, onCancel }: { text: string; onCancel?: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <AppLoading size="sm" text={text} />
      {onCancel && (
        <AppButton size="xs" variant="ghost" leftIcon={<X />} onClick={onCancel}>
          Huỷ
        </AppButton>
      )}
    </div>
  )
}

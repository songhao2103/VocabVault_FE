import { AppSwitch, type AppSwitchProps } from '@/components/common'
import { useSetLearned } from '../hooks/use-vocabulary'
import type { WordSummary } from '../types'

export interface LearnedSwitchProps extends Pick<
  AppSwitchProps,
  'label' | 'description' | 'className' | 'aria-label'
> {
  word: Pick<WordSummary, 'id' | 'isLearned'>
}

/** Marks a saved word as learned; saved immediately. */
export function LearnedSwitch({ word, ...props }: LearnedSwitchProps) {
  const { mutate, isPending } = useSetLearned(word.id)
  return (
    <AppSwitch
      {...props}
      checked={word.isLearned}
      disabled={isPending}
      onCheckedChange={(checked) => mutate(checked)}
    />
  )
}

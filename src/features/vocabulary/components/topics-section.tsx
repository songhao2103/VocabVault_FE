import { Check, Tags } from 'lucide-react'
import { useController } from 'react-hook-form'
import { AppErrorState, AppSkeleton } from '@/components/common'
import { cn } from '@/lib/utils'
import { useTopics } from '../hooks/use-vocabulary'
import { SectionCard, SectionEmpty } from './section-card'
import { useWordEditorForm } from '../hooks/use-word-editor-form'

/** Topics are a system catalogue: the user only toggles them on the word. */
export function TopicsSection() {
  const { control } = useWordEditorForm()
  const { field } = useController({ control, name: 'topicIds' })
  const { data: topics, isPending, error, refetch } = useTopics()
  const selected = new Set(field.value)

  const toggle = (topicId: string) =>
    field.onChange(
      selected.has(topicId)
        ? field.value.filter((id) => id !== topicId)
        : [...field.value, topicId],
    )

  return (
    <SectionCard
      icon={<Tags />}
      title="Chủ đề"
      description={selected.size > 0 ? `Đã chọn ${selected.size}` : 'Chọn một hoặc nhiều chủ đề'}
      id="word-topics"
    >
      {isPending ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <AppSkeleton key={index} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      ) : error ? (
        <AppErrorState error={error} onRetry={() => refetch()} className="py-4" />
      ) : topics.length === 0 ? (
        <SectionEmpty>Hệ thống chưa có chủ đề.</SectionEmpty>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chủ đề">
          {topics.map((topic) => {
            const active = selected.has(topic.id)
            return (
              <button
                key={topic.id}
                type="button"
                aria-pressed={active}
                title={topic.description ?? undefined}
                onClick={() => toggle(topic.id)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors',
                  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-muted',
                )}
              >
                {active && <Check className="size-3.5" />}
                {topic.name}
              </button>
            )
          })}
        </div>
      )}
    </SectionCard>
  )
}

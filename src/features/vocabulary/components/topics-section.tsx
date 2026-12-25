import { Check, Plus, Tags } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useController } from 'react-hook-form'
import { AppButton, AppErrorState, AppInput, AppSkeleton } from '@/components/common'
import { isAppError } from '@/services'
import { matchesSearch } from '@/utils/string'
import { LIMITS } from '../constants'
import { useCreateTopic, useTopics } from '../hooks/use-vocabulary'
import { useWordEditorForm } from '../hooks/use-word-editor-form'
import { findTopicByName, sortTopics } from '../utils/topics'
import { SectionCard } from './section-card'
import { TopicChip } from './topic-chip'

/**
 * Tags the word with topics. One input both finds a topic and creates a
 * missing one, so the user never leaves the word being written.
 */
export function TopicsSection() {
  const { control, getValues } = useWordEditorForm()
  const { field } = useController({ control, name: 'topicIds' })
  const { data, isPending, error, refetch } = useTopics()
  const createTopic = useCreateTopic()
  const [text, setText] = useState('')

  const topics = useMemo(() => sortTopics(data ?? []), [data])
  const selected = new Set(field.value)
  const name = text.trim()
  const existing = findTopicByName(topics, name)
  const visible = topics.filter((topic) => matchesSearch(topic.name, name))
  // e.g. a duplicate name created on another device; other errors are toasted.
  const nameError = isAppError(createTopic.error)
    ? createTopic.error.fieldErrors?.name?.[0]
    : undefined

  const toggle = (topicId: string) =>
    field.onChange(
      selected.has(topicId)
        ? field.value.filter((id) => id !== topicId)
        : [...field.value, topicId],
    )

  /** Reads the current value: it may have changed while a topic was being created. */
  const select = (topicId: string) => {
    field.onChange([...new Set([...getValues('topicIds'), topicId])])
    setText('')
  }

  const submit = () => {
    if (!name || createTopic.isPending) return
    if (existing) select(existing.id)
    else createTopic.mutate({ name, description: null }, { onSuccess: (topic) => select(topic.id) })
  }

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
      ) : !data ? (
        <AppErrorState error={error} onRetry={() => void refetch()} className="py-4" />
      ) : (
        <>
          <div className="grid gap-1.5">
            <AppInput
              aria-label="Tìm hoặc tạo chủ đề"
              placeholder="Tìm hoặc tạo chủ đề..."
              autoComplete="off"
              maxLength={LIMITS.topicName}
              value={text}
              invalid={Boolean(nameError)}
              readOnly={createTopic.isPending}
              onChange={(event) => {
                setText(event.target.value)
                if (createTopic.isError) createTopic.reset()
              }}
              onKeyDown={(event) => {
                // Enter also ends a composition (Vietnamese IME).
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                event.preventDefault() // never submits the word
                submit()
              }}
            />
            {nameError && (
              <p role="alert" className="text-sm text-destructive">
                {nameError}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Chủ đề">
            {visible.map((topic) => (
              <TopicChip
                key={topic.id}
                active={selected.has(topic.id)}
                icon={selected.has(topic.id) && <Check />}
                title={topic.description ?? undefined}
                onClick={() => toggle(topic.id)}
              >
                {topic.name}
              </TopicChip>
            ))}
            {name && !existing && (
              <AppButton
                variant="outline"
                size="sm"
                className="max-w-full rounded-full border-dashed"
                leftIcon={<Plus />}
                loading={createTopic.isPending}
                onClick={submit}
              >
                <span className="truncate">Tạo “{name}”</span>
              </AppButton>
            )}
          </div>
        </>
      )}
    </SectionCard>
  )
}

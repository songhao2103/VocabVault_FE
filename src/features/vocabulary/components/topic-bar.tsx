import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppButton, AppErrorState, AppSkeleton, useConfirm } from '@/components/common'
import { useDeleteTopic, useTopics } from '../hooks/use-vocabulary'
import type { Topic } from '../types'
import { sortTopics } from '../utils/topics'
import { TopicChip } from './topic-chip'
import { TopicFormDialog } from './topic-form-dialog'

export interface TopicBarProps {
  selectedId: string | undefined
  onSelect: (topicId: string | null) => void
}

/**
 * Topics above the word list: pick one to filter, and manage the user's own
 * right there. System topics are read-only, so they never show edit actions.
 */
export function TopicBar({ selectedId, onSelect }: TopicBarProps) {
  const confirm = useConfirm()
  const { data, isPending, error, refetch } = useTopics()
  const { mutateAsync: removeTopic } = useDeleteTopic()
  /** `undefined`: closed, `null`: creating. */
  const [editing, setEditing] = useState<Topic | null | undefined>(undefined)

  const topics = useMemo(() => sortTopics(data ?? []), [data])
  const selected = topics.find((topic) => topic.id === selectedId)

  const handleDelete = (topic: Topic) =>
    void confirm({
      title: `Xoá chủ đề "${topic.name}"?`,
      description: 'Các từ trong chủ đề vẫn được giữ lại trong sổ. Không thể hoàn tác.',
      confirmText: 'Xoá',
      variant: 'destructive',
      onConfirm: async () => {
        await removeTopic(topic.id)
        onSelect(null)
      },
    })

  if (isPending) {
    return (
      <div className="flex flex-wrap gap-2" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => (
          <AppSkeleton key={index} className="h-8 w-24 rounded-full" />
        ))}
      </div>
    )
  }
  if (!data) return <AppErrorState error={error} onRetry={() => void refetch()} className="py-4" />

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo chủ đề">
        <TopicChip active={!selectedId} onClick={() => onSelect(null)}>
          Tất cả
        </TopicChip>
        {topics.map((topic) => (
          <TopicChip
            key={topic.id}
            active={topic.id === selectedId}
            title={topic.description ?? undefined}
            onClick={() => onSelect(topic.id === selectedId ? null : topic.id)}
          >
            {topic.name}
          </TopicChip>
        ))}
        <AppButton
          variant="ghost"
          size="sm"
          className="rounded-full"
          leftIcon={<Plus />}
          onClick={() => setEditing(null)}
        >
          Chủ đề mới
        </AppButton>
      </div>

      {selected && (!selected.isSystem || selected.description) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {selected.description && (
            <p className="min-w-0 break-words text-muted-foreground">{selected.description}</p>
          )}
          {!selected.isSystem && (
            <div className="flex gap-1">
              <AppButton
                variant="ghost"
                size="xs"
                leftIcon={<Pencil />}
                onClick={() => setEditing(selected)}
              >
                Sửa chủ đề
              </AppButton>
              <AppButton
                variant="ghost"
                size="xs"
                className="text-destructive hover:text-destructive"
                leftIcon={<Trash2 />}
                onClick={() => handleDelete(selected)}
              >
                Xoá chủ đề
              </AppButton>
            </div>
          )}
        </div>
      )}

      {editing !== undefined && (
        <TopicFormDialog topic={editing} onClose={() => setEditing(undefined)} />
      )}
    </div>
  )
}

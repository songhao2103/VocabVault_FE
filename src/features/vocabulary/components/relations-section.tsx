import { ArrowLeft, ArrowRight, Link2, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { AppBadge, AppButton, AppInput, AppSelect, useConfirm } from '@/components/common'
import { EntitySelector } from '@/components/business'
import { LIMITS, RELATION_TYPE_CONFIG, RELATION_TYPE_OPTIONS, wordPath } from '../constants'
import { useCreateRelation, useDeleteRelation, useWords } from '../hooks/use-vocabulary'
import { RELATION_TYPES, type RelationType, type WordDetail, type WordSummary } from '../types'
import { SectionCard, SectionEmpty } from './section-card'

export interface RelationsSectionProps {
  /** null while creating: relations need a saved word on both sides. */
  word: WordDetail | null
}

/**
 * Relations are saved immediately (not with the "Lưu" button): they link two
 * existing words and show on both of them.
 */
export function RelationsSection({ word }: RelationsSectionProps) {
  return (
    <SectionCard
      icon={<Link2 />}
      title="Quan hệ từ"
      description="Đồng nghĩa, trái nghĩa, phái sinh... với các từ khác trong sổ của bạn"
      id="word-relations"
    >
      {word ? (
        <>
          <RelationList word={word} />
          <AddRelationForm word={word} />
        </>
      ) : (
        <SectionEmpty>Lưu từ trước, sau đó có thể liên kết với các từ khác.</SectionEmpty>
      )}
    </SectionCard>
  )
}

function RelationList({ word }: { word: WordDetail }) {
  const confirm = useConfirm()
  const { mutateAsync: deleteRelation } = useDeleteRelation(word.id)

  if (word.relations.length === 0) return <SectionEmpty>Chưa có quan hệ nào.</SectionEmpty>

  const groups = RELATION_TYPES.map((type) => ({
    type,
    items: word.relations.filter((relation) => relation.relationType === type),
  })).filter((group) => group.items.length > 0)

  return (
    <div className="grid gap-3">
      {groups.map((group) => (
        <div key={group.type} className="grid gap-1.5">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {RELATION_TYPE_CONFIG[group.type].label}
          </span>
          <ul className="flex flex-wrap gap-2">
            {group.items.map((relation) => {
              const directed = RELATION_TYPE_CONFIG[relation.relationType].directed
              const Arrow = relation.isOutgoing ? ArrowRight : ArrowLeft
              return (
                <li
                  key={relation.id}
                  title={relation.note ?? undefined}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-background pr-1 pl-3 text-sm"
                >
                  {directed && (
                    <Arrow
                      className="size-3.5 text-muted-foreground"
                      aria-label={relation.isOutgoing ? 'phái sinh ra' : 'phái sinh từ'}
                    />
                  )}
                  <Link
                    to={wordPath(relation.relatedWordId)}
                    className="font-medium hover:underline"
                  >
                    {relation.relatedWordText}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Xoá quan hệ với ${relation.relatedWordText}`}
                    className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                    onClick={() =>
                      void confirm({
                        title: `Xoá quan hệ với "${relation.relatedWordText}"?`,
                        description: 'Quan hệ sẽ biến mất ở cả hai từ.',
                        confirmText: 'Xoá',
                        variant: 'destructive',
                        onConfirm: () => deleteRelation(relation.id),
                      })
                    }
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {word.relations.some((relation) => relation.relationType === 'Derived') && (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowRight className="size-3" /> từ này phái sinh ra ·
          <ArrowLeft className="size-3" /> phái sinh từ
        </p>
      )}
    </div>
  )
}

function AddRelationForm({ word }: { word: WordDetail }) {
  const [target, setTarget] = useState<WordSummary | null>(null)
  const [relationType, setRelationType] = useState<RelationType>('Synonym')
  const [note, setNote] = useState('')
  const [search, setSearch] = useState('')
  const createRelation = useCreateRelation(word.id)

  const { data, isFetching } = useWords({
    page: 1,
    pageSize: 20,
    search: search.trim().slice(0, LIMITS.search) || undefined,
    sort: [{ field: 'text', direction: 'asc' }],
  })
  const candidates = (data?.items ?? []).filter((item) => item.id !== word.id)

  const submit = async () => {
    if (!target || createRelation.isPending) return
    try {
      await createRelation.mutateAsync({
        targetWordId: target.id,
        relationType,
        note: note.trim() || null,
      })
      setTarget(null)
      setNote('')
    } catch {
      // Toasted by the global mutation policy (e.g. 409 relation already exists).
    }
  }

  return (
    <div className="grid gap-2 border-t pt-4">
      <span className="text-sm font-medium">Thêm quan hệ</span>
      <div className="grid gap-2 sm:grid-cols-2">
        <AppSelect
          aria-label="Loại quan hệ"
          options={RELATION_TYPE_OPTIONS}
          value={relationType}
          onValueChange={(value) => setRelationType(value as RelationType)}
        />
        <EntitySelector<WordSummary>
          items={candidates}
          getKey={(item) => item.id}
          getLabel={(item) => item.text}
          renderItem={(item) => (
            <span className="flex min-w-0 flex-col">
              <span className="font-medium">{item.text}</span>
              {item.vietnameseMeanings.length > 0 && (
                <span className="truncate text-xs text-muted-foreground">
                  {item.vietnameseMeanings.join('; ')}
                </span>
              )}
            </span>
          )}
          value={target}
          onChange={setTarget}
          onSearchChange={setSearch}
          loading={isFetching && !data}
          placeholder="Chọn từ..."
          searchPlaceholder="Tìm trong sổ từ vựng..."
          emptyText="Không có từ phù hợp"
        />
      </div>
      <AppInput
        aria-label="Ghi chú quan hệ"
        placeholder="Ghi chú (không bắt buộc)"
        maxLength={LIMITS.note}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        // Inside the word form: Enter must not submit it.
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          void submit()
        }}
      />
      {relationType === 'Derived' && target && (
        <p className="text-xs text-muted-foreground">
          “{word.text}” phái sinh ra “{target.text}”.
        </p>
      )}
      <AppButton
        size="sm"
        variant="secondary"
        leftIcon={<Plus />}
        disabled={!target}
        loading={createRelation.isPending}
        onClick={() => void submit()}
        className="justify-self-start"
      >
        Thêm quan hệ
      </AppButton>
      <AppBadge variant="outline" className="justify-self-start font-normal">
        Quan hệ được lưu ngay, không cần bấm Lưu
      </AppBadge>
    </div>
  )
}

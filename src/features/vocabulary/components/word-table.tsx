import { X } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AppButton, AppSelect, useConfirm } from '@/components/common'
import {
  DataTable,
  DataTableToolbar,
  useDataTable,
  useServerTableState,
} from '@/components/data-table'
import { PART_OF_SPEECH_OPTIONS, wordPath } from '../constants'
import { useDeleteWord, useLoadWord, useTopics, useWords } from '../hooks/use-vocabulary'
import { PARTS_OF_SPEECH, type PartOfSpeech, type WordSummary } from '../types'
import { getMainPronunciation } from '../utils/word-audio'
import { getWordColumns } from './word-columns'

const DEFAULT_SORTING = [{ id: 'createdAt', desc: true }]
const ALL = 'all'
/** URL keys of the single-value filters (the API takes one topic / one part of speech). */
const FILTER_KEYS = { topicId: 'topic', partOfSpeech: 'pos' } as const

function useWordFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const topicId = searchParams.get(FILTER_KEYS.topicId) ?? undefined
  const rawPos = searchParams.get(FILTER_KEYS.partOfSpeech)
  const partOfSpeech = PARTS_OF_SPEECH.find((pos) => pos === rawPos)

  /** Changing a filter goes back to the first page. */
  const setFilters = (next: { topicId?: string | null; partOfSpeech?: string | null }) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        Object.entries(next).forEach(([name, value]) => {
          if (value === undefined) return
          const key = FILTER_KEYS[name as keyof typeof FILTER_KEYS]
          if (value) params.set(key, value)
          else params.delete(key)
        })
        params.delete('page')
        return params
      },
      { replace: true },
    )

  return { topicId, partOfSpeech, setFilters }
}

export function WordTable() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { mutateAsync: removeWord } = useDeleteWord()
  const loadWord = useLoadWord()
  const { data: topics } = useTopics()
  const { topicId, partOfSpeech, setFilters } = useWordFilters()

  const tableState = useServerTableState({ defaultPageSize: 20, defaultSorting: DEFAULT_SORTING })
  const params = useMemo(
    () => ({ ...tableState.listParams, filters: { topicId, partOfSpeech } }),
    [tableState.listParams, topicId, partOfSpeech],
  )
  const { data, isPending, isFetching, error, refetch } = useWords(params)

  const columns = useMemo(
    () =>
      getWordColumns({
        loadPronunciation: async (word) => getMainPronunciation(await loadWord(word.id)),
        onEdit: (word) => navigate(wordPath(word.id)),
        onDelete: (word: WordSummary) =>
          void confirm({
            title: `Xoá từ "${word.text}"?`,
            description:
              'Toàn bộ nghĩa, ví dụ, dạng từ, phát âm và quan hệ của từ này sẽ bị xoá. Không thể hoàn tác.',
            confirmText: 'Xoá',
            variant: 'destructive',
            onConfirm: () => removeWord(word.id),
          }),
      }),
    [navigate, confirm, removeWord, loadWord],
  )

  const table = useDataTable({
    mode: 'server',
    data: data?.items ?? [],
    rowCount: data?.totalCount ?? 0,
    columns,
    getRowId: (word) => word.id,
    enableMultiSort: false,
    state: tableState.state,
    onPaginationChange: tableState.onPaginationChange,
    onSortingChange: tableState.onSortingChange,
    onGlobalFilterChange: tableState.onGlobalFilterChange,
  })

  const topicOptions = [
    { value: ALL, label: 'Tất cả chủ đề' },
    ...(topics ?? []).map((topic) => ({ value: topic.id, label: topic.name })),
  ]
  const posOptions = [{ value: ALL, label: 'Tất cả từ loại' }, ...PART_OF_SPEECH_OPTIONS]
  const hasFilter = Boolean(topicId || partOfSpeech)

  return (
    <DataTable
      table={table}
      loading={isPending}
      fetching={isFetching}
      error={error}
      onRetry={() => refetch()}
      toolbar={
        <DataTableToolbar
          table={table}
          searchPlaceholder="Tìm từ..."
          exportOptions={{ fileName: 'so-tu-vung' }}
        >
          <AppSelect
            aria-label="Lọc theo chủ đề"
            size="sm"
            className="w-44"
            options={topicOptions}
            value={topicId ?? ALL}
            onValueChange={(value) => setFilters({ topicId: value === ALL ? null : value })}
          />
          <AppSelect
            aria-label="Lọc theo từ loại"
            size="sm"
            className="w-44"
            options={posOptions}
            value={partOfSpeech ?? ALL}
            onValueChange={(value) =>
              setFilters({ partOfSpeech: value === ALL ? null : (value as PartOfSpeech) })
            }
          />
          {hasFilter && (
            <AppButton
              variant="ghost"
              size="sm"
              rightIcon={<X />}
              onClick={() => setFilters({ topicId: null, partOfSpeech: null })}
            >
              Bỏ lọc
            </AppButton>
          )}
        </DataTableToolbar>
      }
    />
  )
}

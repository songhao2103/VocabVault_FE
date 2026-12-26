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
import { LEARNED_OPTIONS, PART_OF_SPEECH_OPTIONS, POPULARITY_OPTIONS, wordPath } from '../constants'
import { useDeleteWord, useLoadWord, useWords } from '../hooks/use-vocabulary'
import { PARTS_OF_SPEECH, POPULARITY_LEVELS, type WordSummary } from '../types'
import { getMainPronunciation } from '../utils/word-audio'
import { TopicBar } from './topic-bar'
import { getWordColumns } from './word-columns'

const DEFAULT_SORTING = [{ id: 'createdAt', desc: true }]
const ALL = 'all'
/** URL keys of the filters (the API takes a single value for each). */
const FILTER_KEYS = {
  topicId: 'topic',
  partOfSpeech: 'pos',
  popularity: 'popularity',
  isLearned: 'learned',
} as const
type FilterName = keyof typeof FILTER_KEYS

const POS_FILTER_OPTIONS = [{ value: ALL, label: 'Tất cả từ loại' }, ...PART_OF_SPEECH_OPTIONS]
const POPULARITY_FILTER_OPTIONS = [{ value: ALL, label: 'Mọi độ phổ biến' }, ...POPULARITY_OPTIONS]
const LEARNED_FILTER_OPTIONS = [{ value: ALL, label: 'Tất cả trạng thái' }, ...LEARNED_OPTIONS]

function useWordFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const topicId = searchParams.get(FILTER_KEYS.topicId) ?? undefined
  const rawPos = searchParams.get(FILTER_KEYS.partOfSpeech)
  const partOfSpeech = PARTS_OF_SPEECH.find((pos) => pos === rawPos)

  const rawPopularity = searchParams.get(FILTER_KEYS.popularity)
  const popularity = POPULARITY_LEVELS.find((level) => String(level) === rawPopularity)
  const rawLearned = searchParams.get(FILTER_KEYS.isLearned)
  const isLearned = rawLearned === 'true' ? true : rawLearned === 'false' ? false : undefined
  const filters = useMemo(
    () => ({ topicId, partOfSpeech, popularity, isLearned }),
    [topicId, partOfSpeech, popularity, isLearned],
  )

  /** Changing a filter goes back to the first page. */
  const setFilters = (next: Partial<Record<FilterName, string | null>>) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        Object.entries(next).forEach(([name, value]) => {
          if (value === undefined) return
          const key = FILTER_KEYS[name as FilterName]
          if (value) params.set(key, value)
          else params.delete(key)
        })
        params.delete('page')
        return params
      },
      { replace: true },
    )

  return { filters, setFilters }
}

export function WordTable() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { mutateAsync: removeWord } = useDeleteWord()
  const loadWord = useLoadWord()
  const { filters, setFilters } = useWordFilters()

  const tableState = useServerTableState({ defaultPageSize: 20, defaultSorting: DEFAULT_SORTING })
  const params = useMemo(
    () => ({ ...tableState.listParams, filters }),
    [tableState.listParams, filters],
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

  const hasFilter = Object.values(filters).some((value) => value !== undefined)

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <TopicBar selectedId={filters.topicId} onSelect={(id) => setFilters({ topicId: id })} />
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
              aria-label="Lọc theo từ loại"
              size="sm"
              className="w-44"
              options={POS_FILTER_OPTIONS}
              value={filters.partOfSpeech ?? ALL}
              onValueChange={(value) => setFilters({ partOfSpeech: value === ALL ? null : value })}
            />
            <AppSelect
              aria-label="Lọc theo độ phổ biến"
              size="sm"
              className="w-44"
              options={POPULARITY_FILTER_OPTIONS}
              value={String(filters.popularity ?? ALL)}
              onValueChange={(value) => setFilters({ popularity: value === ALL ? null : value })}
            />
            <AppSelect
              aria-label="Lọc theo trạng thái thuộc"
              size="sm"
              className="w-44"
              options={LEARNED_FILTER_OPTIONS}
              value={String(filters.isLearned ?? ALL)}
              onValueChange={(value) => setFilters({ isLearned: value === ALL ? null : value })}
            />
            {hasFilter && (
              <AppButton
                variant="ghost"
                size="sm"
                rightIcon={<X />}
                onClick={() =>
                  setFilters({
                    topicId: null,
                    partOfSpeech: null,
                    popularity: null,
                    isLearned: null,
                  })
                }
              >
                Bỏ lọc
              </AppButton>
            )}
          </DataTableToolbar>
        }
      />
    </div>
  )
}

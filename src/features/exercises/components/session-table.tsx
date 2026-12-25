import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AppSelect } from '@/components/common'
import {
  DataTable,
  DataTableToolbar,
  useDataTable,
  useServerTableState,
  type DataTableColumnDef,
} from '@/components/data-table'
import { useTopics } from '@/features/vocabulary'
import { formatDateTime } from '@/utils/date'
import { EXERCISE_TYPE_CONFIG, SESSION_STATUS_CONFIG, sessionPath } from '../constants'
import { useSessions } from '../hooks/use-exercises'
import { EXERCISE_TYPES, SESSION_STATUSES, type ExerciseSession } from '../types'
import { getSessionScore } from '../utils/session'
import { SessionLabel, SessionStatusBadge } from './session-label'

const ALL = 'all'
const TYPE_OPTIONS = [
  { value: ALL, label: 'Tất cả dạng bài' },
  ...EXERCISE_TYPES.map((value) => ({ value, label: EXERCISE_TYPE_CONFIG[value].label })),
]
const STATUS_OPTIONS = [
  { value: ALL, label: 'Tất cả trạng thái' },
  ...SESSION_STATUSES.map((value) => ({ value, label: SESSION_STATUS_CONFIG[value].label })),
]

/** Session history, newest first (fixed by the server). Filters live in the URL. */
export function SessionTable() {
  const navigate = useNavigate()
  const { data: topics } = useTopics()
  const [searchParams, setSearchParams] = useSearchParams()
  const type = EXERCISE_TYPES.find((value) => value === searchParams.get('type'))
  const status = SESSION_STATUSES.find((value) => value === searchParams.get('status'))

  const setFilter = (name: 'type' | 'status', value: string) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        if (value === ALL) params.delete(name)
        else params.set(name, value)
        params.delete('page')
        return params
      },
      { replace: true },
    )

  const { state, onPaginationChange } = useServerTableState({ defaultPageSize: 20 })
  const { pageIndex, pageSize } = state.pagination
  const { data, isPending, isFetching, error, refetch } = useSessions({
    page: pageIndex + 1,
    pageSize,
    filters: { type, status },
  })

  const columns = useMemo<DataTableColumnDef<ExerciseSession>[]>(
    () => [
      {
        id: 'type',
        header: 'Bài tập',
        size: 200,
        cell: ({ row }) => (
          <Link
            to={sessionPath(row.original.id)}
            onClick={(event) => event.stopPropagation()}
            className="font-medium text-primary hover:underline"
          >
            <SessionLabel session={row.original} />
          </Link>
        ),
      },
      {
        id: 'topic',
        header: 'Chủ đề',
        size: 180,
        cell: ({ row }) =>
          row.original.topicId
            ? (topics?.find((topic) => topic.id === row.original.topicId)?.name ?? '—')
            : 'Tất cả',
      },
      {
        id: 'status',
        header: 'Trạng thái',
        size: 140,
        cell: ({ row }) => <SessionStatusBadge status={row.original.status} />,
      },
      {
        id: 'progress',
        header: 'Đã làm',
        size: 100,
        cell: ({ row: { original } }) =>
          `${original.answeredCount + original.reportedCount}/${original.totalQuestions}`,
      },
      {
        id: 'score',
        header: 'Đúng',
        size: 140,
        cell: ({ row }) => {
          const { correct, total, percent } = getSessionScore(row.original)
          return percent === null ? '—' : `${correct}/${total} (${percent}%)`
        },
      },
      {
        id: 'createdAt',
        header: 'Ngày tạo',
        size: 160,
        cell: ({ row }) => formatDateTime(row.original.createdAt),
      },
    ],
    [topics],
  )

  const table = useDataTable({
    mode: 'server',
    data: data?.items ?? [],
    rowCount: data?.totalCount ?? 0,
    columns,
    getRowId: (session) => session.id,
    state,
    onPaginationChange,
  })

  return (
    <DataTable
      table={table}
      loading={isPending}
      fetching={isFetching}
      error={error}
      onRetry={() => refetch()}
      onRowClick={(row) => void navigate(sessionPath(row.original.id))}
      toolbar={
        <DataTableToolbar table={table} searchable={false} showViewOptions={false}>
          <AppSelect
            aria-label="Lọc theo dạng bài"
            size="sm"
            className="w-44"
            options={TYPE_OPTIONS}
            value={type ?? ALL}
            onValueChange={(value) => setFilter('type', value)}
          />
          <AppSelect
            aria-label="Lọc theo trạng thái"
            size="sm"
            className="w-44"
            options={STATUS_OPTIONS}
            value={status ?? ALL}
            onValueChange={(value) => setFilter('status', value)}
          />
        </DataTableToolbar>
      }
    />
  )
}

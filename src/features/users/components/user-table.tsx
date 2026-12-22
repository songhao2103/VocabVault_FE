import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { DataTable, DataTableToolbar, useDataTable } from '@/components/data-table'
import { useUsers } from '../hooks/use-users'
import { getUserColumns } from './user-columns'
import { USER_LOCK_OPTIONS } from '../constants/status'

/** Client-side table: `GET /api/users` returns every user, without paging. */
export function UserTable() {
  const navigate = useNavigate()
  const { data, isPending, isFetching, error, refetch } = useUsers()

  const columns = useMemo(
    () => getUserColumns({ onView: (user) => navigate(`/users/${user.id}`) }),
    [navigate],
  )

  const table = useDataTable({
    data: data ?? [],
    columns,
    getRowId: (user) => user.id,
    initialSorting: [{ id: 'displayName', desc: false }],
  })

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
          searchPlaceholder="Tìm theo tên, email, số điện thoại..."
          filters={[{ columnId: 'status', title: 'Trạng thái', options: USER_LOCK_OPTIONS }]}
          exportOptions={{ fileName: 'nguoi-dung' }}
        />
      }
    />
  )
}

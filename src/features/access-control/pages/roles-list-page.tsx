import { Eye } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppBadge, PageContainer } from '@/components/common'
import {
  createActionsColumn,
  DataTable,
  DataTableColumnHeader,
  DataTableToolbar,
  useDataTable,
  type DataTableColumnDef,
} from '@/components/data-table'
import { useRoles } from '../hooks/use-access-control'
import type { RoleDto } from '../types'

export function RolesListPage() {
  const navigate = useNavigate()
  const { data, isPending, isFetching, error, refetch } = useRoles()

  const columns = useMemo<DataTableColumnDef<RoleDto>[]>(
    () => [
      {
        accessorKey: 'name',
        meta: { label: 'Tên vai trò' },
        size: 240,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <Link to={`/roles/${row.original.id}`} className="font-medium hover:underline">
            {row.original.name}
          </Link>
        ),
      },
      {
        accessorKey: 'code',
        meta: { label: 'Mã' },
        size: 180,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ getValue }) => <code className="text-xs">{getValue<string>()}</code>,
      },
      {
        accessorKey: 'description',
        meta: { label: 'Mô tả' },
        size: 320,
        enableSorting: false,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ getValue }) => getValue<string | null>() ?? '—',
      },
      {
        id: 'permissionCount',
        accessorFn: (role) => role.permissions.length,
        meta: { label: 'Số quyền', align: 'right' },
        size: 120,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ getValue }) => <AppBadge variant="secondary">{getValue<number>()}</AppBadge>,
      },
      createActionsColumn<RoleDto>(({ original: role }) => [
        {
          key: 'view',
          label: 'Xem & phân quyền',
          icon: <Eye />,
          onSelect: () => navigate(`/roles/${role.id}`),
        },
      ]),
    ],
    [navigate],
  )

  const table = useDataTable({
    data: data ?? [],
    columns,
    getRowId: (role) => role.id,
    initialSorting: [{ id: 'name', desc: false }],
  })

  return (
    <PageContainer
      title="Vai trò"
      description="Danh sách vai trò và quyền thuộc từng vai trò"
      width="full"
    >
      <DataTable
        table={table}
        loading={isPending}
        fetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        toolbar={<DataTableToolbar table={table} searchPlaceholder="Tìm theo tên, mã..." />}
      />
    </PageContainer>
  )
}

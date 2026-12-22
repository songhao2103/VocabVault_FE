import { Eye } from 'lucide-react'
import { Link } from 'react-router'
import { AppAvatar } from '@/components/common'
import {
  createActionsColumn,
  DataTableColumnHeader,
  type DataTableColumnDef,
} from '@/components/data-table'
import type { User } from '../types'
import { UserStatusBadge } from './user-status-badge'

export interface UserColumnActions {
  onView: (user: User) => void
}

export function getUserColumns(actions: UserColumnActions): DataTableColumnDef<User>[] {
  return [
    {
      accessorKey: 'displayName',
      meta: { label: 'Người dùng' },
      size: 260,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => (
        <Link
          to={`/users/${row.original.id}`}
          className="flex min-w-0 items-center gap-3 hover:underline"
        >
          <AppAvatar name={row.original.displayName} src={row.original.avatar} size="sm" />
          <span className="truncate font-medium">{row.original.displayName}</span>
        </Link>
      ),
    },
    {
      accessorKey: 'email',
      meta: { label: 'Email' },
      size: 260,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
    },
    {
      accessorKey: 'phoneNumber',
      meta: { label: 'Số điện thoại' },
      size: 160,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ getValue }) => getValue<string | null>() ?? '—',
    },
    {
      id: 'status',
      accessorFn: (user) => (user.isLocked ? 'locked' : 'active'),
      filterFn: 'inArray',
      meta: {
        label: 'Trạng thái',
        exportValue: (user) => (user.isLocked ? 'Đã khoá' : 'Hoạt động'),
      },
      size: 140,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => <UserStatusBadge isLocked={row.original.isLocked} />,
    },
    createActionsColumn<User>(({ original: user }) => [
      {
        key: 'view',
        label: 'Xem & phân quyền',
        icon: <Eye />,
        onSelect: () => actions.onView(user),
      },
    ]),
  ]
}

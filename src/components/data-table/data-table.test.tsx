import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen, waitFor, within } from '@/test/test-utils'
import { createSelectColumn } from './columns'
import { DataTable } from './data-table'
import { DataTableColumnHeader } from './data-table-column-header'
import { DataTableToolbar } from './data-table-toolbar'
import type { DataTableColumnDef } from './types'
import { useDataTable } from './use-data-table'

interface Row {
  id: string
  name: string
  city: string
}

const data: Row[] = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  name: `Người ${String(i + 1).padStart(2, '0')}`,
  city: i % 2 === 0 ? 'Hà Nội' : 'Đà Nẵng',
}))

const columns: DataTableColumnDef<Row>[] = [
  createSelectColumn<Row>(),
  {
    accessorKey: 'name',
    meta: { label: 'Tên' },
    header: ({ column }) => <DataTableColumnHeader column={column} />,
  },
  {
    accessorKey: 'city',
    meta: { label: 'Thành phố' },
    header: ({ column }) => <DataTableColumnHeader column={column} />,
  },
]

function ClientTable({ rows = data, loading = false }: { rows?: Row[]; loading?: boolean }) {
  const table = useDataTable({
    data: rows,
    columns,
    getRowId: (r) => r.id,
    enableRowSelection: true,
  })
  return (
    <DataTable
      table={table}
      loading={loading}
      toolbar={
        <DataTableToolbar
          table={table}
          bulkActions={(selected) => <span>bulk:{selected.length}</span>}
        />
      }
    />
  )
}

const bodyRows = () => screen.getAllByRole('row').slice(1)

describe('DataTable (client mode)', () => {
  it('paginates locally', async () => {
    const { user } = renderWithProviders(<ClientTable />)
    expect(bodyRows()).toHaveLength(10)
    expect(screen.getByText('Hiển thị 1–10 / 25')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Trang sau' }))
    expect(screen.getByText('Người 11')).toBeInTheDocument()
  })

  it('sorts by clicking a header', async () => {
    const { user } = renderWithProviders(<ClientTable />)
    await user.click(screen.getByRole('button', { name: /Tên/ }))
    await user.click(screen.getByRole('button', { name: /Tên/ }))
    expect(within(bodyRows()[0] as HTMLElement).getByText('Người 25')).toBeInTheDocument()
  })

  it('debounced, accent-insensitive global search', async () => {
    const { user } = renderWithProviders(<ClientTable />)
    await user.type(screen.getByRole('textbox', { name: 'Tìm kiếm' }), 'da nang')
    await waitFor(() => expect(screen.getByText('Hiển thị 1–10 / 12')).toBeInTheDocument(), {
      timeout: 2000,
    })
  })

  it('selects rows and shows bulk actions', async () => {
    const { user } = renderWithProviders(<ClientTable />)
    await user.click(screen.getByRole('checkbox', { name: 'Chọn tất cả' }))
    expect(screen.getByText('bulk:10')).toBeInTheDocument()
  })

  it('renders empty and loading states', () => {
    const { unmount } = renderWithProviders(<ClientTable rows={[]} />)
    expect(screen.getByText('Chưa có dữ liệu')).toBeInTheDocument()
    unmount()
    renderWithProviders(<ClientTable loading />)
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
  })
})

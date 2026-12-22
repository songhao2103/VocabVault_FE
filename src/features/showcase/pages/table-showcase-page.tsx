import { PackageX, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppEmptyState,
  appToast,
  PageContainer,
} from '@/components/common'
import {
  createActionsColumn,
  createExpandColumn,
  createSelectColumn,
  DataTable,
  DataTableColumnHeader,
  DataTableToolbar,
  EditableCell,
  useDataTable,
  type DataTableColumnDef,
} from '@/components/data-table'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import { CATEGORY_OPTIONS, generateProducts, type Product } from '../data/products'

const categoryLabel = (value: string) =>
  CATEGORY_OPTIONS.find((option) => option.value === value)?.label ?? value

/**
 * Client-side DataTable: the full dataset is in memory, the table sorts,
 * filters, searches and paginates locally. Also shows inline editing, row
 * expansion, bulk actions, column resize/order/visibility and Excel export.
 */
export function TableShowcasePage() {
  const [products, setProducts] = useState(() => generateProducts())

  const columns = useMemo<DataTableColumnDef<Product>[]>(
    () => [
      createSelectColumn<Product>(),
      createExpandColumn<Product>(),
      {
        accessorKey: 'sku',
        meta: { label: 'SKU', className: 'font-mono text-xs' },
        size: 110,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
      },
      {
        accessorKey: 'name',
        meta: { label: 'Tên sản phẩm', editable: { type: 'text' } },
        size: 220,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: EditableCell,
      },
      {
        accessorKey: 'category',
        filterFn: 'inArray',
        meta: {
          label: 'Danh mục',
          editable: { type: 'select', options: CATEGORY_OPTIONS },
          exportValue: (p) => categoryLabel(p.category),
        },
        size: 170,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: EditableCell,
      },
      {
        accessorKey: 'price',
        meta: {
          label: 'Đơn giá',
          align: 'right',
          editable: { type: 'number', min: 0, step: 1000 },
          formatValue: (value) => formatCurrency(Number(value)),
        },
        size: 150,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: EditableCell,
      },
      {
        accessorKey: 'stock',
        meta: { label: 'Tồn kho', align: 'right' },
        size: 110,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        // Custom cell rendering
        cell: ({ getValue }) => {
          const stock = getValue<number>()
          return (
            <AppBadge variant={stock === 0 ? 'destructive' : stock < 30 ? 'warning' : 'success'}>
              {stock}
            </AppBadge>
          )
        },
      },
      {
        accessorKey: 'updatedAt',
        meta: { label: 'Cập nhật', exportValue: (p) => new Date(p.updatedAt) },
        size: 120,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ getValue }) => formatDate(getValue<string>()),
      },
      createActionsColumn<Product>((row) => [
        {
          key: 'delete',
          label: 'Xoá',
          icon: <Trash2 />,
          destructive: true,
          onSelect: () => setProducts((list) => list.filter((p) => p.id !== row.original.id)),
        },
      ]),
    ],
    [],
  )

  const table = useDataTable({
    data: products,
    columns,
    getRowId: (product) => product.id,
    enableRowSelection: true,
    getRowCanExpand: () => true,
    initialSorting: [{ id: 'sku', desc: false }],
    meta: {
      // Inline edit commit: here local state; in a real feature, a mutation.
      updateData: async (row, columnId, value) => {
        await new Promise((resolve) => setTimeout(resolve, 400))
        setProducts((list) => list.map((p) => (p.id === row.id ? { ...p, [columnId]: value } : p)))
        appToast.success('Đã cập nhật')
      },
    },
  })

  return (
    <PageContainer
      title="DataTable (client-side)"
      description="Toàn bộ dữ liệu ở frontend: phù hợp danh sách nhỏ. Xem trang Người dùng cho ví dụ server-side."
      width="full"
    >
      <AppAlert variant="info">
        Nhấn vào ô Tên / Danh mục / Đơn giá để sửa trực tiếp. Shift + nhấn tiêu đề cột để sắp xếp
        nhiều cột. Kéo mép tiêu đề để đổi độ rộng.
      </AppAlert>
      <DataTable
        table={table}
        renderSubComponent={(row) => (
          <p className="text-sm text-muted-foreground">
            {row.original.description} Giá: {formatCurrency(row.original.price)}
          </p>
        )}
        emptyState={
          <AppEmptyState
            icon={<PackageX />}
            title="Không có sản phẩm"
            description="Thử xoá bộ lọc hoặc thêm sản phẩm mới."
          />
        }
        toolbar={
          <DataTableToolbar
            table={table}
            searchPlaceholder="Tìm sản phẩm (không dấu cũng được)..."
            filters={[{ columnId: 'category', title: 'Danh mục', options: CATEGORY_OPTIONS }]}
            exportOptions={{ fileName: 'san-pham' }}
            bulkActions={(rows, clear) => (
              <AppButton
                size="xs"
                variant="destructive"
                leftIcon={<Trash2 />}
                onClick={() => {
                  const ids = new Set(rows.map((r) => r.id))
                  setProducts((list) => list.filter((p) => !ids.has(p.id)))
                  clear()
                  appToast.success(`Đã xoá ${ids.size} sản phẩm`)
                }}
              >
                Xoá đã chọn
              </AppButton>
            )}
          />
        }
      />
    </PageContainer>
  )
}

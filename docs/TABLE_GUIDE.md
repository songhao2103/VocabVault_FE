# Hướng dẫn DataTable

`@/components/data-table`, xây trên TanStack Table 8. Gồm:

- **`useDataTable`**: engine, chỉ giữ state, không có UI;
- **`DataTable`**: render bảng;
- **`DataTableToolbar`**: tìm kiếm, bộ lọc, ẩn/hiện cột, export, bulk actions;
- helpers dựng cột.

Ví dụ thật:

- client-side: `src/features/showcase/pages/table-showcase-page.tsx` (`/showcase/data-table`);
- server-side: `src/features/users/components/user-table.tsx` (`/users`).

## 1. Chọn chế độ

|                                     | `mode: 'client'` (mặc định)                          | `mode: 'server'`                    |
| ----------------------------------- | ---------------------------------------------------- | ----------------------------------- |
| Dữ liệu                             | Toàn bộ nằm ở frontend                               | Một trang từ API                    |
| Sort / filter / search / phân trang | TanStack xử lý trong bộ nhớ                          | Gửi lên API qua `ListParams`        |
| Dùng khi                            | Danh sách nhỏ (< vài nghìn dòng), dữ liệu tham chiếu | Dữ liệu nghiệp vụ                   |
| State                               | Nội bộ                                               | `useServerTableState` (đồng bộ URL) |

## 2. Định nghĩa cột

```tsx
const columns = useMemo<DataTableColumnDef<User>[]>(
  () => [
    createSelectColumn<User>(), // checkbox chọn dòng (tự ẩn nếu enableRowSelection=false)
    createExpandColumn<User>(), // nút mở rộng dòng
    {
      accessorKey: 'fullName',
      header: ({ column }) => <DataTableColumnHeader column={column} />, // sort + menu cột
      meta: { label: 'Họ tên' }, // dùng cho header, ẩn/hiện cột, export
      size: 220,
    },
    {
      accessorKey: 'status',
      filterFn: 'inArray', // (client) cho faceted filter nhiều giá trị
      meta: { label: 'Trạng thái', exportValue: (u) => USER_STATUS_CONFIG[u.status].label },
      cell: ({ row }) => <StatusBadge status={row.original.status} config={USER_STATUS_CONFIG} />,
    },
    {
      accessorKey: 'price',
      meta: { label: 'Đơn giá', align: 'right' },
      cell: ({ getValue }) => formatCurrency(getValue<number>()),
    },
    createActionsColumn<User>((row) => [
      {
        key: 'edit',
        label: 'Sửa',
        icon: <Pencil />,
        hidden: !canUpdate,
        onSelect: () => edit(row.original),
      },
      { type: 'separator', key: 'sep' },
      {
        key: 'delete',
        label: 'Xoá',
        destructive: true,
        hidden: !canDelete,
        onSelect: () => remove(row.original),
      },
    ]),
  ],
  [canUpdate, canDelete],
)
```

**Luôn** `useMemo` cho `columns`, nếu không bảng sẽ render lại vô hạn.

`meta` hỗ trợ:

| Key                            | Ý nghĩa                                                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `label`                        | Tên cột hiển thị                                                                                                      |
| `align`                        | `left \| center \| right` (header + cell)                                                                             |
| `className`, `headerClassName` |                                                                                                                       |
| `editable`                     | `{ type: 'text' }`, `{ type: 'number', min, max, step }`, `{ type: 'select', options }`; kết hợp `cell: EditableCell` |
| `formatValue`                  | Định dạng giá trị hiển thị của `EditableCell` (vd. tiền tệ)                                                           |
| `exportValue(row)`             | Giá trị ghi ra Excel (mặc định là giá trị cell)                                                                       |
| `excludeFromExport`            | Bỏ cột khi export                                                                                                     |

Thuộc tính TanStack thường dùng: `enableSorting`, `enableHiding`, `enableResizing`, `size`, `minSize`.

## 3. Client-side

```tsx
const table = useDataTable({
  data: products,
  columns,
  getRowId: (p) => p.id,
  enableRowSelection: true,
  getRowCanExpand: () => true,
  initialSorting: [{ id: 'sku', desc: false }],
  initialPageSize: 10,
})

<DataTable
  table={table}
  renderSubComponent={(row) => <ProductDetail product={row.original} />}
  toolbar={
    <DataTableToolbar
      table={table}
      searchPlaceholder="Tìm sản phẩm..."
      filters={[{ columnId: 'category', title: 'Danh mục', options: CATEGORY_OPTIONS }]}
      exportOptions={{ fileName: 'san-pham' }}
      bulkActions={(rows, clear) => <AppButton onClick={() => { remove(rows); clear() }}>Xoá</AppButton>}
    />
  }
/>
```

Ở chế độ client, ô tìm kiếm không phân biệt dấu tiếng Việt.

## 4. Server-side

```tsx
const tableState = useServerTableState({ defaultSorting: [{ id: 'createdAt', desc: true }] })
const { data, isPending, isFetching, error, refetch } = useUsers(tableState.listParams)

const table = useDataTable({
  mode: 'server',
  data: data?.items ?? [],
  rowCount: data?.totalCount ?? 0,
  columns,
  getRowId: (u) => u.id,                      // bắt buộc để giữ selection khi đổi trang
  state: tableState.state,
  onPaginationChange: tableState.onPaginationChange,
  onSortingChange: tableState.onSortingChange,
  onColumnFiltersChange: tableState.onColumnFiltersChange,
  onGlobalFilterChange: tableState.onGlobalFilterChange,
})

<DataTable table={table} loading={isPending} fetching={isFetching} error={error} onRetry={refetch} toolbar={...} />
```

- State được lưu trên URL: `?page=2&size=20&q=abc&sort=name.asc,email.desc&f.status=active,locked`. Có thể chia sẻ link, giữ được sau khi reload và khi dùng nút back/forward. Thêm `urlPrefix` nếu trang có nhiều bảng, hoặc `syncWithUrl: false` nếu không muốn lưu lên URL.
- Đổi sort/filter/search → tự về trang 1. Ô tìm kiếm có debounce.
- `listParams` → `ListParams` → contract serialize ra query string mà backend hiểu (xem API_GUIDE).
- Query dùng `placeholderData: keepPreviousData`: khi chuyển trang, bảng giữ dữ liệu cũ và hiện thanh tiến trình (`fetching`) thay vì nháy skeleton.

## 5. Props của `DataTable`

| Prop                        | Ý nghĩa                                  |
| --------------------------- | ---------------------------------------- |
| `table`                     | Kết quả `useDataTable`                   |
| `loading`                   | Lần tải đầu: hiện skeleton               |
| `fetching`                  | Tải lại nền: hiện thanh tiến trình mảnh  |
| `error`, `onRetry`          | Hiện `AppErrorState` trong bảng          |
| `emptyState`                | Nội dung khi không có dòng               |
| `toolbar`                   | Thường là `DataTableToolbar`             |
| `renderSubComponent(row)`   | Nội dung dòng mở rộng                    |
| `onRowClick(row)`           |                                          |
| `stickyHeader`, `maxHeight` | Header dính khi cuộn trong khung         |
| `pagination`                | `false` để ẩn, hoặc truyền node tuỳ biến |

## 6. Toolbar

| Prop                               | Ý nghĩa                                                             |
| ---------------------------------- | ------------------------------------------------------------------- |
| `searchable`, `searchPlaceholder`  | Ô tìm kiếm (global filter)                                          |
| `filters`                          | `{ columnId, title, options }[]`: bộ lọc faceted chọn nhiều giá trị |
| `bulkActions(selectedRows, clear)` | Hiện khi có dòng được chọn                                          |
| `actions`                          | Nút bổ sung bên phải                                                |
| `exportOptions`                    | `{ fileName, onExport? }`: export Excel                             |
| `showViewOptions`                  | Menu ẩn/hiện, sắp xếp thứ tự và reset cột                           |

## 7. Export Excel

- Không có `onExport`: xuất **các cột đang hiển thị**, theo thứ tự hiện tại. Nếu có dòng đang chọn thì xuất các dòng đó; nếu không, ở client mode xuất mọi dòng đã lọc, ở server mode xuất trang hiện tại.
- Với server mode, để xuất toàn bộ dữ liệu nên dùng endpoint export của backend:

  ```ts
  exportOptions={{ fileName: 'nguoi-dung', onExport: async () => {
    const { blob, fileName } = await apiClient.download('/users/export', { params: serialize(listParams) })
    downloadBlob(blob, fileName ?? 'nguoi-dung.xlsx')
  } }}
  ```

- ExcelJS (~900 kB) chỉ được tải khi bấm export.
- Hàm cấp thấp: `exportTableToExcel(table, { fileName, scope })`, `exportToExcel({ columns, rows })` trong `@/utils/excel`.

## 8. Sửa trực tiếp (inline edit)

```tsx
{ accessorKey: 'price', cell: EditableCell,
  meta: { label: 'Đơn giá', align: 'right', editable: { type: 'number', min: 0 }, formatValue: (v) => formatCurrency(Number(v)) } }

useDataTable({
  ...,
  meta: {
    updateData: (row, columnId, value) => updateProduct.mutateAsync({ id: row.id, [columnId]: value }),
  },
})
```

Bấm vào ô để sửa. Enter hoặc blur để lưu, Esc để huỷ. Trong lúc chờ promise, ô hiện spinner. Nếu lỗi, giá trị được khôi phục.

## 9. Tính năng khác

- **Multi-sort**: giữ Shift khi bấm tiêu đề cột.
- **Resize cột**: kéo mép tiêu đề.
- **Ẩn/hiện, đổi thứ tự cột**: menu "Cột"; `initialColumnVisibility`, `initialColumnOrder`.
- **Chọn dòng có điều kiện**: `enableRowSelection: (row) => row.original.status !== 'locked'`.
- **Phân quyền**: tắt `enableRowSelection` khi người dùng không có quyền với bulk actions; ẩn action bằng `hidden` trong `createActionsColumn`.

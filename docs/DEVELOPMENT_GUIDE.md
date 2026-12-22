# Quy chuẩn phát triển

## 1. Tạo feature mới (ví dụ: `orders`)

Feature mẫu đầy đủ để sao chép: **`src/features/users`**.

### Bước 1: Cấu trúc thư mục

```
src/features/orders/
├── api/
│   ├── orders.endpoints.ts   # hằng số endpoint
│   ├── orders.api.ts         # createResourceService + endpoint riêng
│   ├── orders.keys.ts        # createQueryKeys('orders')
│   └── orders.queries.ts     # queryOptions dùng chung
├── components/               # component riêng của feature (OrderTable, OrderFormDialog, ...)
├── constants/
│   ├── permissions.ts        # ORDER_PERMISSIONS + augment PermissionRegistry
│   └── status.ts             # cấu hình StatusBadge, options cho filter
├── hooks/use-orders.ts       # useOrders, useOrder, useCreateOrder, ...
├── pages/                    # mỗi trang một file, export tên (OrdersListPage)
├── schemas/order.schema.ts   # Zod + mapper form ↔ DTO
├── types.ts                  # entity, DTO, filters
├── routes.ts                 # defineRoutes([...])
├── navigation.ts             # NavItem[]
└── index.ts                  # PUBLIC API: chỉ export những gì nơi khác cần
```

Bỏ những thư mục chưa dùng; feature nhỏ (như `dashboard`) chỉ cần `pages`, `routes`, `navigation`.

### Bước 2: Types & API

```ts
// types.ts
export interface Order {
  id: string
  code: string
  status: OrderStatus
  total: number
  createdAt: string
}
export interface OrderFilters {
  status?: OrderStatus[]
}

// api/orders.endpoints.ts
export const ORDER_ENDPOINTS = { base: '/orders', approve: '/orders/:id/approve' } as const

// api/orders.api.ts
const resource = createResourceService<Order, CreateOrderDto, UpdateOrderDto, OrderFilters>(
  ORDER_ENDPOINTS.base,
)
export const ordersApi = {
  ...resource,
  approve: (id: string) => apiClient.post<Order>(buildUrl(ORDER_ENDPOINTS.approve, { id })),
}

// api/orders.keys.ts
export const orderKeys = createQueryKeys('orders')

// api/orders.queries.ts
export const orderQueries = {
  list: (params: ListParams<OrderFilters>) =>
    queryOptions({
      queryKey: orderKeys.list(params),
      queryFn: ({ signal }) => ordersApi.list(params, { signal }),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: orderKeys.detail(id),
      queryFn: ({ signal }) => ordersApi.getById(id, { signal }),
    }),
}
```

### Bước 3: Hooks

```ts
export const useOrders = (params: ListParams<OrderFilters>) => useQuery(orderQueries.list(params))

export function useApproveOrder() {
  return useMutation({
    mutationFn: (id: string) => ordersApi.approve(id),
    meta: { successMessage: 'Đã duyệt đơn hàng', invalidates: [orderKeys.all] },
  })
}
```

### Bước 4: Permissions

Xem [AUTH_GUIDE §4](AUTH_GUIDE.md#4-rbac). Khai báo `ORDER_PERMISSIONS` và augment `PermissionRegistry`.

### Bước 5: Pages, routes, navigation

```ts
// routes.ts
export const orderRoutes = defineRoutes([
  {
    path: '/orders',
    handle: { breadcrumb: 'Đơn hàng', permission: ORDER_PERMISSIONS.view },
    children: [
      {
        index: true,
        handle: { title: 'Đơn hàng' },
        lazy: lazyPage(() => import('./pages/orders-list-page'), 'OrdersListPage'),
      },
      {
        path: ':id',
        handle: { title: 'Chi tiết đơn hàng', breadcrumb: 'Chi tiết' },
        lazy: lazyPage(() => import('./pages/order-detail-page'), 'OrderDetailPage'),
      },
    ],
  },
])

// navigation.ts
export const orderNavItems: NavItem[] = [
  {
    id: 'orders',
    label: 'Đơn hàng',
    icon: ShoppingCart,
    path: '/orders',
    permission: ORDER_PERMISSIONS.view,
  },
]

// index.ts
export { orderRoutes } from './routes'
export { orderNavItems } from './navigation'
```

Breadcrumb động (vd. hiện mã đơn hàng): `handle.breadcrumb` nhận hàm `(match) => string`.

### Bước 6: Đăng ký với app (2 dòng)

```ts
// src/app/router/registry.ts
export const protectedRoutes = [...dashboardRoutes, ...userRoutes, ...orderRoutes, ...]

// src/app/config/navigation.ts
{ id: 'sales', title: 'Bán hàng', items: [...orderNavItems] }
```

### Bước 7: Mock API & test

- `src/mocks/handlers/orders.handlers.ts` + dữ liệu trong `db.ts` (nếu backend chưa sẵn sàng).
- `src/features/orders/orders.test.tsx`: render trang bằng `renderWithProviders`, mock phiên bằng `mockSession`, dữ liệu qua MSW.

### Bước 8: Kiểm tra

```bash
npm run check      # typecheck + lint + test
npm run build
```

## 2. Quy tắc import

- Dùng alias `@/…`; không dùng `../../`.
- Feature → feature khác: **chỉ** qua `@/features/<x>` (index), không import sâu.
- Feature không import `@/components/ui/*`, `radix-ui`, `sonner`, `@/app/*`.
- Lớp dùng chung không import `@/features/*`.

ESLint sẽ báo lỗi khi vi phạm (`eslint.config.js`).

## 3. Đặt tên

| Loại                       | Quy ước                                           | Ví dụ                                  |
| -------------------------- | ------------------------------------------------- | -------------------------------------- |
| File                       | kebab-case                                        | `user-form-dialog.tsx`, `use-users.ts` |
| Component                  | PascalCase, export tên (không default export)     | `export function UserTable()`          |
| Page                       | hậu tố `Page`                                     | `UsersListPage`                        |
| Hook                       | `use` + tên                                       | `useUsers`, `useCreateUser`            |
| Component hệ thống         | tiền tố `App`                                     | `AppButton`                            |
| Hằng số                    | UPPER_SNAKE                                       | `USER_PERMISSIONS`                     |
| Query keys / queries / api | `<entity>Keys`, `<entity>Queries`, `<entity>sApi` | `userKeys`, `userQueries`, `usersApi`  |
| Test                       | đặt cạnh mã, `*.test.ts(x)`                       |                                        |

## 4. TypeScript

- `strict`, cùng `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters`, `verbatimModuleSyntax` (dùng `import type`).
- Không dùng `any`. Ngoại lệ duy nhất có chú thích: `DataTableColumnDef` (giới hạn của TanStack Table).
- Model nội bộ ≠ DTO: chuyển đổi trong `mappers`/`schemas`, không để component dùng DTO thô nếu shape khác.
- Ngày từ API là chuỗi ISO; dùng `@/utils/date` (`formatDate`, `toApiDate`, `parseDate`).

## 5. React

- Lint dùng luật của React Compiler (`eslint-plugin-react-hooks` v7): không đọc/ghi `ref` trong lúc render, không `setState` đồng bộ trong `useEffect`, không mutate props hay state.
- Dữ liệu server luôn qua React Query; không copy sang `useState`/Zustand.
- Danh sách `columns`, `options` truyền cho bảng/select phải `useMemo` hoặc đặt ở module scope.
- Không tự `toast` lỗi API: QueryClient đã toast theo chính sách chung.

## 6. Styling

- Chỉ dùng Tailwind + token (`bg-background`, `text-muted-foreground`, `text-success`, ...). Không hardcode màu.
- Kết hợp class bằng `cn()` (`@/lib/utils`).
- Kiểm tra cả light/dark và màn hình di động (sidebar chuyển thành sheet dưới `lg`).

## 7. Tiện ích có sẵn (tránh viết lại)

| Nhu cầu                | Dùng                                                                                                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Định dạng ngày/số/tiền | `formatDate`, `formatDateTime`, `formatRelative`, `formatNumber`, `formatPercent`, `formatCompact`, `formatCurrency`, `sumMoney`                                                        |
| Chuỗi                  | `removeDiacritics`, `matchesSearch`, `slugify`, `getInitials`, `truncate`                                                                                                               |
| URL                    | `buildUrl('/users/:id', { id })`, `getSafeRedirect`                                                                                                                                     |
| File                   | `downloadBlob`, `formatBytes`, `isAcceptedFile`                                                                                                                                         |
| Excel                  | `exportToExcel` (lazy)                                                                                                                                                                  |
| Hook                   | `useDisclosure(+WithData)`, `useDebounce`, `useDebouncedCallback`, `useQueryParams`, `useLocalStorage`, `useMediaQuery`/`useIsDesktop`, `usePagination`, `useDocumentTitle`, `useTheme` |
| Loading toàn màn hình  | `withLoadingOverlay(() => task(), 'Đang xử lý...')`                                                                                                                                     |

## 8. Git & review (khuyến nghị)

- Conventional commits: `feat(orders): ...`, `fix(users): ...`.
- Trước khi tạo PR: `npm run check && npm run build`.
- PR thêm feature cần có: routes, permission, test cơ bản, mock handler (nếu backend chưa có).
